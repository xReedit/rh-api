"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
exports.__esModule = true;
// Self-check: editar a una persona no la cambia de local ni de empresa.
//
//   npx ts-node src/services/colaborador.campos.test.ts
//
// Antes el PUT colaborador/update ponia idsede = el del token: quien editaba
// desde otro local "se llevaba" a la persona a su local.
var assert = __importStar(require("assert"));
var colaborador_campos_1 = require("./colaborador.campos");
var r = (0, colaborador_campos_1.camposEditables)({ nombres: 'ANA', idsede: 9, idorg: 7, idcolaborador: 3, dni: '1' });
assert.deepStrictEqual(r, { nombres: 'ANA', dni: '1' });
assert.deepStrictEqual((0, colaborador_campos_1.camposEditables)(undefined), {});
console.log('colaborador.campos OK');
