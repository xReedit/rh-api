// Self-check: ningun SQL crudo pega datos de la peticion dentro del texto.
//
//   npx ts-node src/services/sql-seguro.test.ts
//
// $queryRawUnsafe(`... ${id} ...`) con id de la URL permite inyeccion SQL
// (/byListOrg/1 or 1=1). Los valores van como parametros: $queryRawUnsafe(sql, ...valores).
import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';

// Constantes de configuracion (no vienen de la peticion).
const PERMITIDAS = new Set(['POS_DB']);

function archivos(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) return archivos(p);
        return p.endsWith('.ts') && !p.endsWith('.test.ts') ? [p] : [];
    });
}

const malos: string[] = [];
for (const f of archivos(path.join(__dirname, '..'))) {
    const s = fs.readFileSync(f, 'utf8');
    const re = /\$(queryRawUnsafe|executeRawUnsafe)\s*\(\s*`([^`]*)`/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
        for (const v of m[2].match(/\$\{([^}]*)\}/g) ?? []) {
            if (!PERMITIDAS.has(v.slice(2, -1).trim())) {
                malos.push(`${path.relative(process.cwd(), f)}:${s.slice(0, m.index).split('\n').length} ${v}`);
            }
        }
    }
}
assert.deepStrictEqual(malos, [], 'SQL con datos pegados:\n' + malos.join('\n'));
console.log('sql-seguro OK');
