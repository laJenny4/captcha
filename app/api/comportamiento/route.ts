/*
// app/api/comportamiento/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const {
      clientId,
      pageUrl,
      timeOnPage,
      scrollDepth,
      mouseMovements,
      clicks,
    } = data

    // 1. Buscar el cliente
    const { data: cliente } = await supabaseAdmin
      .from('clientes')
      .select('id')
      .eq('client_id', clientId)
      .single()

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      )
    }

    // 2. Buscar la visita pendiente más reciente
    const { data: visitas } = await supabaseAdmin
      .from('visitas')
      .select('*')
      .eq('cliente_id', cliente.id)
      .eq('page_url', pageUrl)
      .eq('status', 'PENDIENTE')
      .order('created_at', { ascending: false })
      .limit(1)

    if (!visitas || visitas.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Visita no encontrada',
      })
    }

    const visita = visitas[0]

    // 3. Actualizar datos de comportamiento
    const esValida =
      timeOnPage >= 5 &&        // Al menos 5 segundos
      scrollDepth >= 10 &&       // Al menos 10% de scroll
      visita.recaptcha_score >= 0.5  // Score aceptable

    const nuevoEstado = esValida ? 'APROBADA' : 'RECHAZADA'
    const montoPago = esValida ? 0.10 : 0

    await supabaseAdmin
      .from('visitas')
      .update({
        time_on_page: timeOnPage,
        scroll_depth: scrollDepth,
        mouse_movements: mouseMovements,
        clicks: clicks,
        status: nuevoEstado,
        amount_paid: montoPago,
      })
      .eq('id', visita.id)

    // 4. Si es válida, actualizar balance del cliente
    if (esValida) {
      await supabaseAdmin.rpc('incrementar_balance', {
        cliente_id: cliente.id,
        monto: montoPago,
      })

      // O usando update directo:
      // await supabaseAdmin
      //   .from('clientes')
      //   .update({ balance: cliente.balance + montoPago })
      //   .eq('id', cliente.id)
    }

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error('Error actualizando comportamiento:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}*/
// app/api/comportamiento/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
//import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const {
      visitId,
      clientId,
      pageUrl,
      timeOnPage,
      scrollDepth,
      mouseMovements,
      clicks,
      hadFocus,
    } = data
    console.log("VISITID: ", visitId)
    console.log("CLIENTID: ", clientId)
    console.log("PAGEURL: ", pageUrl)
    console.log("TIMEONPAGE: ", timeOnPage)
    console.log("SCROLLDEPTH: ", scrollDepth)
    console.log("MOUSEMOVEMENTS: ", mouseMovements)
    console.log("CLICKS: ", clicks)
    console.log("HADFOCUS: ", hadFocus)

    /* // 1. Buscar el cliente
     const { data: cliente } = await supabaseAdmin
       .from('clientes')
       .select('id')
       .eq('client_id', clientId)
       .single()
 
     if (!cliente) {
       return NextResponse.json(
         { success: false, error: 'Cliente no encontrado' },
         { status: 404 }
       )
     }*/

    /* // 2. Buscar la visita pendiente más reciente
     const { data: visitas } = await supabaseAdmin
       .from('visitas')
       .select('*')
       .eq('cliente_id', cliente.id)
       .eq('page_url', pageUrl)
       .eq('status', 'PENDIENTE')
       .order('created_at', { ascending: false })
       .limit(1)
 
     if (!visitas || visitas.length === 0) {
       return NextResponse.json({
         success: false,
         error: 'Visita no encontrada',
       })
     }
 */
    /* const visita = visitas[0]
 
     // 3. Actualizar datos de comportamiento
     const esValida =
       timeOnPage >= 5 &&        // Al menos 5 segundos
       scrollDepth >= 10 &&       // Al menos 10% de scroll
       visita.recaptcha_score >= 0.5  // Score aceptable
 
     const nuevoEstado = esValida ? 'APROBADA' : 'RECHAZADA'
     const montoPago = esValida ? 0.10 : 0*/

    /*   await supabaseAdmin
         .from('visitas')
         .update({
           time_on_page: timeOnPage,
           scroll_depth: scrollDepth,
           mouse_movements: mouseMovements,
           clicks: clicks,
           status: nuevoEstado,
           amount_paid: montoPago,
         })
         .eq('id', visita.id)
   
       // 4. Si es válida, actualizar balance del cliente
       if (esValida) {
         await supabaseAdmin.rpc('incrementar_balance', {
           cliente_id: cliente.id,
           monto: montoPago,
         })
   
         // O usando update directo:
         // await supabaseAdmin
         //   .from('clientes')
         //   .update({ balance: cliente.balance + montoPago })
         //   .eq('id', cliente.id)
       }*/

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error('Error actualizando comportamiento:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
