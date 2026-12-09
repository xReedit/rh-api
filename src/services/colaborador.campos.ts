/** Lo que se puede cambiar al editar a una persona: todo menos de que local/empresa es y su id. */
export function camposEditables(body: any) {
    const { idsede, idorg, idcolaborador, ...campos } = body || {}
    return campos
}
