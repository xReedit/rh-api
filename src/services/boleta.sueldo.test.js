"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
// Self-check del sueldo base por mes.
//
//   npx ts-node src/services/boleta.sueldo.test.ts
//
// La parte con BD corre dentro de una transaccion que se deshace al final:
// crea un colaborador de prueba y no deja nada guardado.
var assert = __importStar(require("assert"));
var client_1 = require("@prisma/client");
var boleta_sueldo_1 = require("./boleta.sueldo");
// ---- logica pura ----
assert.deepStrictEqual((0, boleta_sueldo_1.planSueldoBase)(null, '2026-03-01'), { tipo: 'crear', estado: '0', f_remove: null });
assert.deepStrictEqual((0, boleta_sueldo_1.planSueldoBase)({ idcolaborador_boleta: 7, periodo: '2026-03-01', estado: '0', f_remove: null }, '2026-03-01'), { tipo: 'actualizar', id: 7 });
assert.deepStrictEqual((0, boleta_sueldo_1.planSueldoBase)({ idcolaborador_boleta: 7, periodo: '2026-01-01', estado: '0', f_remove: null }, '2026-03-01'), { tipo: 'partir', cerrarId: 7, estado: '0', f_remove: null });
// Si la vieja ya tenia final (la quitaron mas adelante), la nueva hereda ese final.
assert.deepStrictEqual((0, boleta_sueldo_1.planSueldoBase)({ idcolaborador_boleta: 7, periodo: '2026-01-01', estado: '1', f_remove: '2026-06-01' }, '2026-03-01'), { tipo: 'partir', cerrarId: 7, estado: '1', f_remove: '2026-06-01' });
// ---- contra la BD (se deshace) ----
var prisma = new client_1.PrismaClient();
var DESHACER = new Error('deshacer');
function sueldoEn(tx, id, periodo) {
    return __awaiter(this, void 0, void 0, function () {
        var filas;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, tx.$queryRawUnsafe('call procedure_get_datos_boleta(?, ?)', id, periodo)];
                case 1:
                    filas = _a.sent();
                    return [2 /*return*/, filas.filter(function (f) { return Number(f.f6) === 42; }).map(function (f) { return String(f.f3); })];
            }
        });
    });
}
(function () { return __awaiter(void 0, void 0, void 0, function () {
    var e_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, 3, 5]);
                return [4 /*yield*/, prisma.$transaction(function (tx) { return __awaiter(void 0, void 0, void 0, function () {
                        var sede, c, base, _a, _b, _c, _d, _e, _f, p, _g, _h, _j, _k;
                        return __generator(this, function (_l) {
                            switch (_l.label) {
                                case 0: return [4 /*yield*/, tx.sede.findFirst({ where: { idsede: { gt: 0 } } })];
                                case 1:
                                    sede = _l.sent();
                                    return [4 /*yield*/, tx.colaborador.create({
                                            data: {
                                                idorg: sede.idorg, idsede: sede.idsede, nombres: 'PRUEBA SUELDO', dni: '0', sexo: 'M',
                                                correo: '', direccion: '', telefono: '', f_nac: '2000-01-01', f_ingreso: '2026-01-01'
                                            }
                                        })];
                                case 2:
                                    c = _l.sent();
                                    base = { idcolaborador: c.idcolaborador, idorg: sede.idorg, hoy: '2026-12-15' };
                                    return [4 /*yield*/, (0, boleta_sueldo_1.guardarSueldoBase)(tx, __assign(__assign({}, base), { periodo: '2026-01-01', importe: '1000' }))];
                                case 3:
                                    _l.sent();
                                    return [4 /*yield*/, (0, boleta_sueldo_1.guardarSueldoBase)(tx, __assign(__assign({}, base), { periodo: '2026-03-01', importe: '1200' }))];
                                case 4:
                                    _l.sent();
                                    _b = (_a = assert).deepStrictEqual;
                                    return [4 /*yield*/, sueldoEn(tx, c.idcolaborador, '2026-02-01')];
                                case 5:
                                    _b.apply(_a, [_l.sent(), ['1,000.00'], 'febrero conserva el viejo']);
                                    _d = (_c = assert).deepStrictEqual;
                                    return [4 /*yield*/, sueldoEn(tx, c.idcolaborador, '2026-03-01')];
                                case 6:
                                    _d.apply(_c, [_l.sent(), ['1,200.00'], 'marzo tiene el nuevo']);
                                    _f = (_e = assert).deepStrictEqual;
                                    return [4 /*yield*/, sueldoEn(tx, c.idcolaborador, '2026-07-01')];
                                case 7:
                                    _f.apply(_e, [_l.sent(), ['1,200.00'], 'y los meses siguientes, una sola fila']);
                                    return [4 /*yield*/, (0, boleta_sueldo_1.guardarSueldoBase)(tx, __assign(__assign({}, base), { periodo: '2026-03-01', importe: '1300' }))];
                                case 8:
                                    p = _l.sent();
                                    assert.strictEqual(p.tipo, 'actualizar');
                                    _h = (_g = assert).deepStrictEqual;
                                    return [4 /*yield*/, sueldoEn(tx, c.idcolaborador, '2026-02-01')];
                                case 9:
                                    _h.apply(_g, [_l.sent(), ['1,000.00']]);
                                    _k = (_j = assert).deepStrictEqual;
                                    return [4 /*yield*/, sueldoEn(tx, c.idcolaborador, '2026-03-01')];
                                case 10:
                                    _k.apply(_j, [_l.sent(), ['1,300.00']]);
                                    throw DESHACER;
                            }
                        });
                    }); })];
            case 1:
                _a.sent();
                return [3 /*break*/, 5];
            case 2:
                e_1 = _a.sent();
                if (e_1 !== DESHACER)
                    throw e_1;
                return [3 /*break*/, 5];
            case 3: return [4 /*yield*/, prisma.$disconnect()];
            case 4:
                _a.sent();
                return [7 /*endfinally*/];
            case 5:
                console.log('boleta.sueldo OK');
                return [2 /*return*/];
        }
    });
}); })()["catch"](function (e) { console.error(e); process.exit(1); });
