// Self-check: editar a una persona no la cambia de local ni de empresa.
//
//   npx ts-node src/services/colaborador.campos.test.ts
//
// Antes el PUT colaborador/update ponia idsede = el del token: quien editaba
// desde otro local "se llevaba" a la persona a su local.
import * as assert from 'assert'
import { camposEditables } from './colaborador.campos'

const r = camposEditables({ nombres: 'ANA', idsede: 9, idorg: 7, idcolaborador: 3, dni: '1' })
assert.deepStrictEqual(r, { nombres: 'ANA', dni: '1' })
assert.deepStrictEqual(camposEditables(undefined), {})
console.log('colaborador.campos OK')
