import { createAdmin } from './01-create-admin.seed';
import { createPuestos } from './02-create-puestos.seed';
import { createTarifas } from './03-create-tarifas.seed';
import { createDemoClientes } from './04-create-demo-clientes.seed';

async function runAllSeeds() {
  console.log('Iniciando seeds de base de datos...');

  try {
    await createAdmin();
    await createPuestos();
    await createTarifas();
    await createDemoClientes();

    console.log('Seeds ejecutados correctamente.');
    process.exit(0);
  } catch (error) {
    console.error('Error ejecutando seeds:', error);
    process.exit(1);
  }
}

runAllSeeds();
