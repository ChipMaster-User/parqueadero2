import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfiguracionService } from '../configuracion/configuracion.service';
import { RegistrosService } from '../vehiculos/registros.service';
import { randomUUID } from 'crypto';
import { tmpdir } from 'os';
import { join } from 'path';
import { promises as fs } from 'fs';
import { spawn } from 'child_process';

type ImpresoraDetectada = {
  nombre: string;
  predeterminada: boolean;
  controlador: string | null;
  puerto: string | null;
};

export enum PerfilImpresion {
  ESTANDAR = 'ESTANDAR',
  EPSON_TM_T20 = 'EPSON_TM_T20',
}

@Injectable()
export class ImpresionService {
  constructor(
    private readonly registrosService: RegistrosService,
    private readonly configuracionService: ConfiguracionService,
  ) {}

  async listarImpresoras(): Promise<ImpresoraDetectada[]> {
    if (process.platform === 'win32') {
      return this.listarImpresorasWindows();
    }

    if (process.platform === 'linux' || process.platform === 'darwin') {
      return this.listarImpresorasUnix();
    }

    return [];
  }

  async obtenerFactura(ticketNumero: string) {
    const [ticket, configuracion] = await Promise.all([
      this.registrosService.buscarPorTicket(ticketNumero),
      this.configuracionService.getConfiguracion(),
    ]);

    const descuentoMonto = Number(ticket.tarifa?.descuento_monto || 0);
    const totalPagado = Number(ticket.tarifa?.valor_total || 0);
    const subtotal = totalPagado + descuentoMonto;
    const ivaPct = 19;
    const ivaMonto = Math.round(totalPagado * (ivaPct / 100));
    const totalConIva = totalPagado + ivaMonto;
    const codigoBarras = this.normalizarPlacaParaBarcode(ticket.vehiculo?.placa || '');
    const mensajeTicket =
      (configuracion.mensaje_ticket || '').trim() ||
      'No deje objetos de valor dentro del vehiculo. Reporte cualquier novedad al personal antes de retirarse.';

    const factura = {
      empresa: {
        nombre: configuracion.nombre_parqueadero,
        nit: configuracion.nit || 'N/D',
        direccion: configuracion.direccion || 'N/D',
        telefono: configuracion.telefono || 'N/D',
        email: configuracion.email || 'N/D',
        mensaje_ticket: mensajeTicket,
      },
      ticket: {
        numero: ticket.ticket_numero,
        placa: ticket.vehiculo?.placa || '-',
        tipo_vehiculo: ticket.vehiculo?.tipo_vehiculo || '-',
        puesto: ticket.puesto_numero || '-',
        entrada: ticket.fecha_entrada,
        salida: ticket.fecha_salida,
        tiempo: ticket.tiempo?.texto || '-',
        codigo_barras: codigoBarras,
      },
      cobro: {
        tarifa_hora: Number(ticket.tarifa?.por_hora || 0),
        subtotal,
        descuento_pct: Number(ticket.tarifa?.descuento_pct || 0),
        descuento_monto: descuentoMonto,
        total: totalPagado,
        iva_pct: ivaPct,
        iva_monto: ivaMonto,
        total_con_iva: totalConIva,
        preferencial: ticket.preferencial === true,
        estado: ticket.estado || 'FINALIZADO',
      },
    };

    return {
      ...factura,
      texto: this.construirTextoFactura(factura),
    };
  }

  async imprimirFactura(
    ticketNumero: string,
    impresora?: string,
    perfil: PerfilImpresion = PerfilImpresion.ESTANDAR,
  ) {
    const impresoraObjetivo = (impresora || '').trim() || (await this.resolverImpresoraAutomatica());
    const perfilFinal =
      perfil === PerfilImpresion.ESTANDAR && this.esEpsonTmT20(impresoraObjetivo)
        ? PerfilImpresion.EPSON_TM_T20
        : perfil;

    const factura = await this.obtenerFactura(ticketNumero);
    if (perfilFinal === PerfilImpresion.EPSON_TM_T20) {
      const contenidoRaw = this.construirBufferEpsonTmT20(factura);
      const archivoRaw = await this.crearArchivoTemporalBuffer(contenidoRaw, 'bin');

      try {
        await this.enviarRawAImpresora(archivoRaw, impresoraObjetivo);
      } finally {
        await fs.unlink(archivoRaw).catch(() => undefined);
      }
    } else {
      const archivoTexto = await this.crearArchivoTemporal(factura.texto);
      try {
        await this.enviarTextoAImpresora(archivoTexto, impresoraObjetivo);
      } finally {
        await fs.unlink(archivoTexto).catch(() => undefined);
      }
    }

    return {
      ok: true,
      mensaje: impresoraObjetivo
        ? `Factura enviada a la impresora ${impresoraObjetivo}`
        : 'Factura enviada a la impresora predeterminada',
      ticket_numero: ticketNumero,
      perfil_impresion: perfilFinal,
      impresora: impresoraObjetivo || null,
    };
  }

  private async listarImpresorasWindows(): Promise<ImpresoraDetectada[]> {
    try {
      const script =
        "Get-Printer | Select-Object Name,DriverName,PortName,Default | ConvertTo-Json -Compress";
      const stdout = await this.ejecutarComando('powershell', ['-NoProfile', '-Command', script]);

      const salida = stdout.trim();
      if (!salida) return [];

      const parsed = JSON.parse(salida);
      const printers = Array.isArray(parsed) ? parsed : [parsed];

      return printers.map((item: any) => ({
        nombre: item.Name,
        predeterminada: Boolean(item.Default),
        controlador: item.DriverName || null,
        puerto: item.PortName || null,
      }));
    } catch {
      return [];
    }
  }

  private async listarImpresorasUnix(): Promise<ImpresoraDetectada[]> {
    try {
      const salida = await this.ejecutarComando('lpstat', ['-p', '-d']);
      const lines = salida
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      let predeterminada = '';
      const impresoras: ImpresoraDetectada[] = [];

      for (const line of lines) {
        if (line.startsWith('system default destination:')) {
          predeterminada = line.split(':')[1]?.trim() || '';
          continue;
        }

        if (line.startsWith('printer ')) {
          const nombre = line.split(/\s+/)[1];
          if (!nombre) continue;
          impresoras.push({
            nombre,
            predeterminada: false,
            controlador: null,
            puerto: null,
          });
        }
      }

      return impresoras.map((printer) => ({
        ...printer,
        predeterminada: printer.nombre === predeterminada,
      }));
    } catch {
      return [];
    }
  }

  private async crearArchivoTemporal(contenido: string) {
    const nombre = `factura-${randomUUID()}.txt`;
    const path = join(tmpdir(), nombre);
    await fs.writeFile(path, contenido, 'utf8');
    return path;
  }

  private async crearArchivoTemporalBuffer(buffer: Buffer, extension: string) {
    const nombre = `factura-${randomUUID()}.${extension}`;
    const path = join(tmpdir(), nombre);
    await fs.writeFile(path, buffer);
    return path;
  }

  private async enviarTextoAImpresora(archivoPath: string, impresora?: string) {
    try {
      if (process.platform === 'win32') {
        const script = impresora?.trim()
          ? `Get-Content -Raw '${this.escapePowerShell(archivoPath)}' | Out-Printer -Name '${this.escapePowerShell(
              impresora.trim(),
            )}'`
          : `Get-Content -Raw '${this.escapePowerShell(archivoPath)}' | Out-Printer`;
        await this.ejecutarComando('powershell', ['-NoProfile', '-Command', script]);
        return;
      }

      if (process.platform === 'linux' || process.platform === 'darwin') {
        if (impresora?.trim()) {
          await this.ejecutarComando('lp', ['-d', impresora.trim(), archivoPath]);
          return;
        }
        await this.ejecutarComando('lp', [archivoPath]);
        return;
      }

      throw new Error('Sistema operativo no soportado');
    } catch (error: any) {
      throw new InternalServerErrorException(
        error?.message || 'No se pudo enviar la factura a la impresora',
      );
    }
  }

  private async enviarRawAImpresora(archivoPath: string, impresora?: string) {
    try {
      if (process.platform === 'win32') {
        await this.enviarRawWindows(archivoPath, impresora);
        return;
      }

      if (process.platform === 'linux' || process.platform === 'darwin') {
        if (impresora?.trim()) {
          await this.ejecutarComando('lp', ['-d', impresora.trim(), '-o', 'raw', archivoPath]);
          return;
        }
        await this.ejecutarComando('lp', ['-o', 'raw', archivoPath]);
        return;
      }

      throw new Error('Sistema operativo no soportado');
    } catch (error: any) {
      throw new InternalServerErrorException(
        error?.message || 'No se pudo enviar la factura RAW a la impresora',
      );
    }
  }

  private async enviarRawWindows(archivoPath: string, impresora?: string) {
    const filePath = this.escapePowerShell(archivoPath);
    const printerName = this.escapePowerShell((impresora || '').trim());

    const script = `
$filePath = '${filePath}'
$printerName = '${printerName}'
if ([string]::IsNullOrWhiteSpace($printerName)) {
  $printerName = (Get-CimInstance Win32_Printer | Where-Object { $_.Default } | Select-Object -First 1 -ExpandProperty Name)
}
if ([string]::IsNullOrWhiteSpace($printerName)) {
  throw 'No se encontro impresora predeterminada'
}

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class RawPrinterHelper {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Ansi)]
  public class DOCINFOA {
    [MarshalAs(UnmanagedType.LPStr)] public string pDocName;
    [MarshalAs(UnmanagedType.LPStr)] public string pOutputFile;
    [MarshalAs(UnmanagedType.LPStr)] public string pDataType;
  }
  [DllImport("winspool.Drv", EntryPoint="OpenPrinterA", SetLastError=true, CharSet=CharSet.Ansi, ExactSpelling=true)]
  public static extern bool OpenPrinter(string szPrinter, out IntPtr hPrinter, IntPtr pd);
  [DllImport("winspool.Drv", EntryPoint="ClosePrinter", SetLastError=true, ExactSpelling=true)]
  public static extern bool ClosePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint="StartDocPrinterA", SetLastError=true, CharSet=CharSet.Ansi, ExactSpelling=true)]
  public static extern bool StartDocPrinter(IntPtr hPrinter, Int32 level, [In] DOCINFOA di);
  [DllImport("winspool.Drv", EntryPoint="EndDocPrinter", SetLastError=true, ExactSpelling=true)]
  public static extern bool EndDocPrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint="StartPagePrinter", SetLastError=true, ExactSpelling=true)]
  public static extern bool StartPagePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint="EndPagePrinter", SetLastError=true, ExactSpelling=true)]
  public static extern bool EndPagePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint="WritePrinter", SetLastError=true, ExactSpelling=true)]
  public static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, Int32 dwCount, out Int32 dwWritten);
}
"@

$bytes = [System.IO.File]::ReadAllBytes($filePath)
$hPrinter = [IntPtr]::Zero
$doc = New-Object RawPrinterHelper+DOCINFOA
$doc.pDocName = 'Factura Parqueadero'
$doc.pDataType = 'RAW'

if (-not [RawPrinterHelper]::OpenPrinter($printerName, [ref]$hPrinter, [IntPtr]::Zero)) {
  throw "No se pudo abrir la impresora: $printerName"
}
try {
  if (-not [RawPrinterHelper]::StartDocPrinter($hPrinter, 1, $doc)) {
    throw 'No se pudo iniciar el documento RAW'
  }
  try {
    [RawPrinterHelper]::StartPagePrinter($hPrinter) | Out-Null
    $ptr = [Runtime.InteropServices.Marshal]::AllocCoTaskMem($bytes.Length)
    try {
      [Runtime.InteropServices.Marshal]::Copy($bytes, 0, $ptr, $bytes.Length)
      $written = 0
      if (-not [RawPrinterHelper]::WritePrinter($hPrinter, $ptr, $bytes.Length, [ref]$written)) {
        throw 'No se pudo escribir en la impresora RAW'
      }
    } finally {
      [Runtime.InteropServices.Marshal]::FreeCoTaskMem($ptr)
    }
    [RawPrinterHelper]::EndPagePrinter($hPrinter) | Out-Null
  } finally {
    [RawPrinterHelper]::EndDocPrinter($hPrinter) | Out-Null
  }
} finally {
  [RawPrinterHelper]::ClosePrinter($hPrinter) | Out-Null
}
`;

    await this.ejecutarComando('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script]);
  }

  private escapePowerShell(value: string) {
    return value.replace(/'/g, "''");
  }

  private construirTextoFactura(factura: any) {
    const divider = '-'.repeat(48);

    return [
      factura.empresa.nombre,
      `NIT: ${factura.empresa.nit}`,
      `Direccion: ${factura.empresa.direccion}`,
      `Telefono: ${factura.empresa.telefono}`,
      `Email: ${factura.empresa.email}`,
      divider,
      `FACTURA TICKET: ${factura.ticket.numero}`,
      `Placa: ${factura.ticket.placa} (${factura.ticket.tipo_vehiculo})`,
      `Puesto: ${factura.ticket.puesto}`,
      `Entrada: ${this.formatearFecha(factura.ticket.entrada)}`,
      `Salida: ${this.formatearFecha(factura.ticket.salida)}`,
      `Tiempo: ${factura.ticket.tiempo}`,
      divider,
      `Tarifa hora: ${this.formatearMoneda(factura.cobro.tarifa_hora)}`,
      `Subtotal: ${this.formatearMoneda(factura.cobro.subtotal)}`,
      `Descuento (${factura.cobro.descuento_pct}%): -${this.formatearMoneda(
        factura.cobro.descuento_monto,
      )}`,
      `TOTAL PAGADO: ${this.formatearMoneda(factura.cobro.total)}`,
      `IVA (${factura.cobro.iva_pct}%): ${this.formatearMoneda(factura.cobro.iva_monto)}`,
      `TOTAL FACTURA: ${this.formatearMoneda(factura.cobro.total_con_iva)}`,
      `Cliente preferencial: ${factura.cobro.preferencial ? 'SI' : 'NO'}`,
      `Estado: ${factura.cobro.estado}`,
      divider,
      factura.empresa.mensaje_ticket,
      divider,
      'Gracias por su visita',
      '',
    ].join('\n');
  }

  private construirBufferEpsonTmT20(factura: any) {
    const ESC = 0x1b;
    const GS = 0x1d;
    const LF = 0x0a;
    const width = 42;

    const lines: number[] = [];
    const pushRaw = (values: number[]) => lines.push(...values);
    const pushText = (text: string) => {
      const normalized = this.normalizarTexto(text);
      const bytes = Buffer.from(normalized, 'ascii');
      lines.push(...bytes, LF);
    };

    // Initialize printer.
    pushRaw([ESC, 0x40]);
    // Left align by default.
    pushRaw([ESC, 0x61, 0x00]);

    // Header centered.
    pushRaw([ESC, 0x61, 0x01]);
    pushRaw([ESC, 0x45, 0x01]);
    pushText(factura.empresa.nombre);
    pushRaw([ESC, 0x45, 0x00]);
    pushRaw([ESC, 0x61, 0x00]);

    pushText(`NIT: ${factura.empresa.nit}`);
    pushText(`Dir: ${factura.empresa.direccion}`);
    pushText(`Tel: ${factura.empresa.telefono}`);
    pushText(`Email: ${factura.empresa.email}`);
    pushText('-'.repeat(width));
    pushText(this.center('FACTURA DE PARQUEO', width));
    pushText('-'.repeat(width));

    pushText(`Ticket: ${factura.ticket.numero}`);
    pushText(`Placa : ${factura.ticket.placa} (${factura.ticket.tipo_vehiculo})`);
    pushText(`Puesto: ${factura.ticket.puesto}`);
    pushText(`Entrada: ${this.formatearFecha(factura.ticket.entrada)}`);
    pushText(`Salida : ${this.formatearFecha(factura.ticket.salida)}`);
    pushText(`Tiempo : ${factura.ticket.tiempo}`);
    pushText('-'.repeat(width));

    pushText(this.alignPair('Tarifa/Hora', this.formatearMoneda(factura.cobro.tarifa_hora), width));
    pushText(this.alignPair('Subtotal', this.formatearMoneda(factura.cobro.subtotal), width));
    pushText(
      this.alignPair(
        `Descuento ${factura.cobro.descuento_pct}%`,
        `-${this.formatearMoneda(factura.cobro.descuento_monto)}`,
        width,
      ),
    );
    pushText('-'.repeat(width));

    pushRaw([ESC, 0x45, 0x01]);
    pushText(this.alignPair('TOTAL PAGADO', this.formatearMoneda(factura.cobro.total), width));
    pushRaw([ESC, 0x45, 0x00]);
    pushText(this.alignPair(`IVA ${factura.cobro.iva_pct}%`, this.formatearMoneda(factura.cobro.iva_monto), width));
    pushRaw([ESC, 0x45, 0x01]);
    pushText(this.alignPair('TOTAL FACTURA', this.formatearMoneda(factura.cobro.total_con_iva), width));
    pushRaw([ESC, 0x45, 0x00]);

    pushText(`Preferencial: ${factura.cobro.preferencial ? 'SI' : 'NO'}`);
    pushText(`Estado: ${factura.cobro.estado}`);
    pushText('-'.repeat(width));

    // Barcode Code128 con la placa.
    pushRaw([ESC, 0x61, 0x01]);
    pushRaw([GS, 0x48, 0x00]); // HRI desactivado (sin texto debajo del codigo)
    pushRaw([GS, 0x68, 0x50]); // altura
    pushRaw([GS, 0x77, 0x02]); // ancho de barra
    pushRaw(this.construirComandoCode128(factura.ticket.codigo_barras));
    pushRaw([LF, LF]);

    pushRaw([ESC, 0x61, 0x01]);
    this.wrapText(factura.empresa.mensaje_ticket, width).forEach((line) => pushText(line));
    pushText('Gracias por su visita');
    pushText('');
    pushText('');
    pushText('');

    // Full cut.
    pushRaw([GS, 0x56, 0x41, 0x10]);

    return Buffer.from(lines);
  }

  private alignPair(left: string, right: string, width: number) {
    const leftNorm = this.normalizarTexto(left);
    const rightNorm = this.normalizarTexto(right);

    if (leftNorm.length + rightNorm.length >= width) {
      return `${leftNorm} ${rightNorm}`;
    }

    const spaces = width - leftNorm.length - rightNorm.length;
    return `${leftNorm}${' '.repeat(spaces)}${rightNorm}`;
  }

  private center(text: string, width: number) {
    const normalized = this.normalizarTexto(text);
    if (normalized.length >= width) return normalized;
    const padLeft = Math.floor((width - normalized.length) / 2);
    const padRight = width - normalized.length - padLeft;
    return `${' '.repeat(padLeft)}${normalized}${' '.repeat(padRight)}`;
  }

  private normalizarTexto(text: string) {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, ' ');
  }

  private normalizarPlacaParaBarcode(placa: string) {
    const normalized = (placa || '')
      .toUpperCase()
      .trim()
      .replace(/[^A-Z0-9]/g, '');
    return normalized || 'PLACA';
  }

  private wrapText(text: string, width: number) {
    const raw = this.normalizarTexto(text || '').trim();
    if (!raw) return [];

    const words = raw.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (next.length <= width) {
        current = next;
        continue;
      }

      if (current) lines.push(current);
      if (word.length <= width) {
        current = word;
      } else {
        const chunks = word.match(new RegExp(`.{1,${width}}`, 'g')) || [];
        lines.push(...chunks.slice(0, -1));
        current = chunks[chunks.length - 1] || '';
      }
    }

    if (current) lines.push(current);
    return lines;
  }

  private construirComandoCode128(data: string) {
    // Code Set B para texto alfanumerico.
    const contenido = `{B${this.normalizarPlacaParaBarcode(data)}`;
    const bytes = [...Buffer.from(contenido, 'ascii')];
    return [0x1d, 0x6b, 0x49, bytes.length, ...bytes];
  }

  private async resolverImpresoraAutomatica(): Promise<string | undefined> {
    const impresoras = await this.listarImpresoras();
    if (!impresoras.length) return undefined;

    const epson = impresoras.find((item) => this.esEpsonTmT20(item.nombre));
    if (epson) return epson.nombre;

    const predeterminada = impresoras.find((item) => item.predeterminada);
    if (predeterminada) return predeterminada.nombre;

    return undefined;
  }

  private esEpsonTmT20(nombre?: string | null) {
    if (!nombre) return false;
    return /EPSON/i.test(nombre) && /TM[-\s]?T20/i.test(nombre);
  }

  private formatearFecha(fecha?: string | Date | null) {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleString('es-CO', {
      timeZone: 'America/Bogota',
    });
  }

  private formatearMoneda(valor: number) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(valor || 0));
  }

  private ejecutarComando(comando: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn(comando, args, { windowsHide: true });
      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (chunk) => {
        stdout += chunk.toString();
      });

      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
      });

      child.on('error', (error) => reject(error));

      child.on('close', (code) => {
        if (code === 0) {
          resolve(stdout);
          return;
        }
        reject(new Error(stderr || `Error ejecutando comando ${comando} (${code})`));
      });
    });
  }
}
