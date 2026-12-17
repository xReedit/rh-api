"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
exports.__esModule = true;
exports.camposEditables = void 0;
/** Lo que se puede cambiar al editar a una persona: todo menos de que local/empresa es y su id. */
function camposEditables(body) {
    var _a = body || {}, idsede = _a.idsede, idorg = _a.idorg, idcolaborador = _a.idcolaborador, campos = __rest(_a, ["idsede", "idorg", "idcolaborador"]);
    return campos;
}
exports.camposEditables = camposEditables;
