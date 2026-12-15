import * as express from "express";
import { PrismaClient } from "@prisma/client";
import { guardarSueldoBase } from "../services/boleta.sueldo";

const prisma = new PrismaClient();
const router = express.Router();

router.get('/', function (req, res) {
    res.status(200).json({ message: 'Estás conectado a tipo contrato boleta' })
});

// create
router.post('/create', async (req: any, res) => {
    const _data = { ...req.body, idorg: req['token'].idorg }
    const rpt = await prisma.colaborador_boleta.create({
        data: _data
    })

    // res.json(rpt)    
    res.status(200).send(rpt);
    prisma.$disconnect();
});

router.get('/byIdColaborador/:id/:periodo', async (req: any, res) => {
    const { id } = req.params
    const { periodo } = req.params    
    // const idorg = Number(req['token'].idorg)
    // const rpt = await prisma.colaborador_boleta.findMany({
    //     where: {
    //         AND:[
    //             { idcolaborador: Number(id) },
    //             { idorg: Number(idorg) },
    //             { estado: '0'}
    //         ]
    //     },
    //     include: {
    //         variables: true
    //     }         
    // })

    // const rawProcedure = `call procedure_get_datos_boleta(${id}, '${periodo}')`
    // Solo boletas de la propia empresa: el id de la URL podia ser de otra.
    const deLaOrg = await prisma.colaborador.count({ where: { idcolaborador: Number(id) || 0, idorg: Number(req['token'].idorg) || 0 } });
    if (!deLaOrg) { res.status(200).send([]); return; }
    let rpt: any = await prisma.$queryRawUnsafe('call procedure_get_datos_boleta(?, ?)', Number(id), String(periodo));    
    let newData: any = []
    if (rpt.length >0 ) {
        newData = rpt.map((item: any) => ({
            idcolaborador_boleta: item.f0,
            idcolaborador: item.f1,
            permanente: item.f2,
            importe: item.f3,
            nom_variable: item.f4,
            idtipo_variable: item.f5,
            idvariables: item.f6,
            fecha_registro: item.f7,
            observaciones: item.f8
        }));
    }

    res.status(200).send(newData);
    prisma.$disconnect();
})

router.put('/update/:id', async (req: any, res) => {
    const { id } = req.params
    const _data = req.body;// { ...req.body, idorg: req['token'].idorg }
    const rpt = await prisma.colaborador_boleta.update({
        data: _data,
        where: { idcolaborador_boleta: Number(id) }
    })

    // res.json(rpt)    
    res.status(200).send(rpt);
    prisma.$disconnect();
});

// El sueldo del contrato cambio: se guarda en la boleta SOLO desde este mes
// (los meses anteriores conservan el que tenian). Ver services/boleta.sueldo.ts
router.put('/sueldo-base', async (req: any, res) => {
    const idorg = Number(req['token'].idorg) || 0;
    const idcolaborador = Number(req.body?.idcolaborador) || 0;
    const periodo = String(req.body?.periodo ?? '');
    const importe = Number(String(req.body?.importe ?? '').replace(/,/g, ''));
    if (!/^\d{4}-\d{2}-01$/.test(periodo) || !Number.isFinite(importe) || importe < 0) {
        return res.status(400).send({ success: false, error: 'Datos incompletos' });
    }
    const deLaOrg = await prisma.colaborador.count({ where: { idcolaborador, idorg } });
    if (!deLaOrg) return res.status(404).send({ success: false, error: 'No existe' });
    const cerrada = await prisma.planilla_periodo.count({ where: { idcolaborador, periodo, cerrado: '1', estado: '0' } });
    if (cerrada) return res.status(409).send({ success: false, error: 'La planilla de ese mes esta cerrada' });

    const plan = await prisma.$transaction((tx) => guardarSueldoBase(tx, {
        idcolaborador, idorg, periodo, importe: String(importe), hoy: new Date().toJSON().slice(0, 10)
    }));
    res.status(200).send({ success: true, plan: plan.tipo });
});

router.put('/remove', async (req: any, res) => {    
    const _data = req.body;// { ...req.body, idorg: req['token'].idorg }

    // restamos un dia para que no figure
    let fechaActual = new Date();
    fechaActual.setDate(fechaActual.getDate() - 1);
    const fechaRestada = fechaActual.toISOString().split('T')[0];
    console.log('fechaRestada', fechaRestada);
    console.log('_data.idcolaborador_boleta', _data);

    const _dataSend = {
        estado: '1',
        f_remove: fechaRestada.toString()
    }

    const rpt = await prisma.colaborador_boleta.update({
        data: _dataSend,
        where: {
            idcolaborador_boleta: Number(_data.idcolaborador_boleta)             
        }
    })

    // res.json(rpt)    
    res.status(200).send(rpt);
    prisma.$disconnect();
});



export default router;