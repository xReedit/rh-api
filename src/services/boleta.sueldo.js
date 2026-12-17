"use strict";
// Sueldo base de la boleta (variable 42) por mes.
//
// La fila es PERMANENTE: vale desde su `periodo` hacia adelante y la leen todos
// los meses siguientes (procedure_get_datos_boleta). Si el sueldo del contrato
// cambia, pisar su importe cambiaria tambien las boletas de meses pasados.
// Por eso el cambio se guarda "desde este mes": la fila vieja se corta aqui
// (estado '1' + f_remove = este mes, asi solo la ven los meses anteriores) y
// nace una nueva desde este mes, que hereda el final que tenia la vieja.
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
exports.guardarSueldoBase = exports.vigenteDe = exports.planSueldoBase = exports.ID_SUELDO_BASE = void 0;
exports.ID_SUELDO_BASE = 42;
var dia = function (v) { return String(v !== null && v !== void 0 ? v : '').slice(0, 10); };
/** Que hacer para que el mes `periodo` (AAAA-MM-01) tenga el sueldo nuevo sin tocar los meses anteriores. */
function planSueldoBase(vigente, periodo) {
    if (!vigente)
        return { tipo: 'crear', estado: '0', f_remove: null };
    // Empezo este mismo mes: ningun mes anterior la lee.
    if (dia(vigente.periodo) === dia(periodo))
        return { tipo: 'actualizar', id: vigente.idcolaborador_boleta };
    var seguiaCortada = vigente.estado === '1';
    return {
        tipo: 'partir',
        cerrarId: vigente.idcolaborador_boleta,
        estado: seguiaCortada ? '1' : '0',
        f_remove: seguiaCortada ? vigente.f_remove : null
    };
}
exports.planSueldoBase = planSueldoBase;
/** La fila de sueldo base que hoy ve ese mes (la misma regla que procedure_get_datos_boleta). */
function vigenteDe(db, idcolaborador, periodo) {
    return __awaiter(this, void 0, void 0, function () {
        var filas;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, db.$queryRawUnsafe("SELECT idcolaborador_boleta, periodo, estado, f_remove\n           FROM colaborador_boleta\n          WHERE idcolaborador = ? AND idvariables = ? AND permanente = '1'\n            AND cast(periodo as date) <= cast(? as date)\n            AND (estado <> '1' OR cast(? as date) < cast(f_remove as date))\n          ORDER BY cast(periodo as date) DESC, idcolaborador_boleta DESC\n          LIMIT 1", idcolaborador, exports.ID_SUELDO_BASE, periodo, periodo)];
                case 1:
                    filas = _a.sent();
                    return [2 /*return*/, filas.length ? __assign(__assign({}, filas[0]), { idcolaborador_boleta: Number(filas[0].idcolaborador_boleta) }) : null];
            }
        });
    });
}
exports.vigenteDe = vigenteDe;
/** Guarda el sueldo `importe` desde `periodo`. `db` es un cliente de transaccion. */
function guardarSueldoBase(db, d) {
    return __awaiter(this, void 0, void 0, function () {
        var plan, _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = planSueldoBase;
                    return [4 /*yield*/, vigenteDe(db, d.idcolaborador, d.periodo)];
                case 1:
                    plan = _a.apply(void 0, [_b.sent(), d.periodo]);
                    if (!(plan.tipo === 'actualizar')) return [3 /*break*/, 3];
                    return [4 /*yield*/, db.colaborador_boleta.update({ where: { idcolaborador_boleta: plan.id }, data: { importe: d.importe } })];
                case 2:
                    _b.sent();
                    return [2 /*return*/, plan];
                case 3:
                    if (!(plan.tipo === 'partir')) return [3 /*break*/, 5];
                    return [4 /*yield*/, db.colaborador_boleta.update({ where: { idcolaborador_boleta: plan.cerrarId }, data: { estado: '1', f_remove: dia(d.periodo) } })];
                case 4:
                    _b.sent();
                    _b.label = 5;
                case 5: return [4 /*yield*/, db.colaborador_boleta.create({
                        data: {
                            idcolaborador: d.idcolaborador, idorg: d.idorg, idvariables: exports.ID_SUELDO_BASE,
                            f_add: d.hoy, periodo: d.periodo, importe: d.importe, permanente: '1',
                            estado: plan.estado, f_remove: plan.f_remove
                        }
                    })];
                case 6:
                    _b.sent();
                    return [2 /*return*/, plan];
            }
        });
    });
}
exports.guardarSueldoBase = guardarSueldoBase;
