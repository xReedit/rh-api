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
var _a;
exports.__esModule = true;
// Self-check: ningun SQL crudo pega datos de la peticion dentro del texto.
//
//   npx ts-node src/services/sql-seguro.test.ts
//
// $queryRawUnsafe(`... ${id} ...`) con id de la URL permite inyeccion SQL
// (/byListOrg/1 or 1=1). Los valores van como parametros: $queryRawUnsafe(sql, ...valores).
var assert = __importStar(require("assert"));
var fs = __importStar(require("fs"));
var path = __importStar(require("path"));
// Constantes de configuracion (no vienen de la peticion).
var PERMITIDAS = new Set(['POS_DB']);
function archivos(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(function (e) {
        var p = path.join(dir, e.name);
        if (e.isDirectory())
            return archivos(p);
        return p.endsWith('.ts') && !p.endsWith('.test.ts') ? [p] : [];
    });
}
var malos = [];
for (var _i = 0, _b = archivos(path.join(__dirname, '..')); _i < _b.length; _i++) {
    var f = _b[_i];
    var s = fs.readFileSync(f, 'utf8');
    var re = /\$(queryRawUnsafe|executeRawUnsafe)\s*\(\s*`([^`]*)`/g;
    var m = void 0;
    while ((m = re.exec(s))) {
        for (var _c = 0, _d = (_a = m[2].match(/\$\{([^}]*)\}/g)) !== null && _a !== void 0 ? _a : []; _c < _d.length; _c++) {
            var v = _d[_c];
            if (!PERMITIDAS.has(v.slice(2, -1).trim())) {
                malos.push("".concat(path.relative(process.cwd(), f), ":").concat(s.slice(0, m.index).split('\n').length, " ").concat(v));
            }
        }
    }
}
assert.deepStrictEqual(malos, [], 'SQL con datos pegados:\n' + malos.join('\n'));
console.log('sql-seguro OK');
