import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Puesto, TipoPuesto, EstadoPuesto } from '../../modules/parqueadero/entities/puesto.entity';

/**
 * Seed 02 - Crear Puestos del Parqueadero
 *
 * CORRECCIÓN: Se usa TipoPuesto y EstadoPuesto del enum en lugar de
 * strings directos, lo que elimina los errores de tipo.
 *
 * Ejecutar: npm run seed:puestos
 */
export async function createPuestos() {
  console.log('🔧 Iniciando creación de puestos...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const puestoRepository = app.get(getRepositoryToken(Puesto));

  try {
    const count = await puestoRepository.count();
    if (count > 0) {
      console.log(`⚠️  Ya existen ${count} puestos. Saltando seed.`);
      await app.close();
      return;
    }

    const puestos: Puesto[] = [];

    // ─── MOTOS: M-01 a M-20 ───────────────────────────────
    console.log('  → Creando 20 puestos para motos...');
    for (let i = 1; i <= 20; i++) {
      puestos.push(
        puestoRepository.create({
          numero: `M-${i.toString().padStart(2, '0')}`,
          tipo: TipoPuesto.MOTO,          // ✅ Usando enum
          estado: EstadoPuesto.DISPONIBLE, // ✅ Usando enum
          ubicacion: 'Sector A - Motos',
        }),
      );
    }

    // ─── AUTOS: A-01 a A-30 ───────────────────────────────
    console.log('  → Creando 30 puestos para autos...');
    for (let i = 1; i <= 30; i++) {
      puestos.push(
        puestoRepository.create({
          numero: `A-${i.toString().padStart(2, '0')}`,
          tipo: TipoPuesto.AUTO,
          estado: EstadoPuesto.DISPONIBLE,
          ubicacion: 'Sector B - Autos',
        }),
      );
    }

    // ─── DISCAPACITADOS: D-01 a D-02 ─────────────────────
    console.log('  → Creando 2 puestos preferenciales...');
    for (let i = 1; i <= 2; i++) {
      puestos.push(
        puestoRepository.create({
          numero: `D-${i.toString().padStart(2, '0')}`,
          tipo: TipoPuesto.DISCAPACITADOS,
          estado: EstadoPuesto.DISPONIBLE,
          ubicacion: 'Sector C - Preferencial',
        }),
      );
    }

    await puestoRepository.save(puestos);

    console.log('✅ Puestos creados exitosamente!');
    console.log(`   Total: ${puestos.length} puestos (20 motos + 30 autos + 2 preferenciales)`);
  } catch (error) {
    console.error('❌ Error al crear puestos:', error);
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  createPuestos();
}