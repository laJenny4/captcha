/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const {
      clientId,
      pageUrl,
      pageTitle,
      referrer,
      recaptchaToken,
      userAgent,
    } = data

    // 1. Verificar que el cliente existe
    // 2. Verificar que la URL pertenece al dominio del cliente
    // 3. Verificar reCAPTCHA
    const recaptchaResponse = await fetch(
      'https://www.google.com/recaptcha/api/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: process.env.RECAPTCHA_SECRET_KEY!,
          response: recaptchaToken,
        }),
      }
    )

    const recaptchaResult = await recaptchaResponse.json()
    const score = recaptchaResult.score || 0
    const hostname = recaptchaResult.hostname

    // Score muy bajo o hostname inválido = posible bot
    // En producción deberías comparar hostname con el dominio registrado del cliente
    if (score < 0.5) {
      console.warn(`[Bot Detected] Score: ${score}, Hostname: ${hostname}, Client: ${clientId}`)
      return NextResponse.json(
        {
          success: false,
          error: 'Score insuficiente',
          score,
        },
        {
          headers: {
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    // Generar un ID de visita único para vincular con el seguimiento de comportamiento
    const visitId = crypto.randomUUID()

    /*
        // 4. Rate limiting - Verificar visitas por IP hoy
        // ... (código de base de datos comentado)
    */

    console.log('✅ Visita validada:', {
      visitId,
      clientId,
      hostname,
      score
    })

    return NextResponse.json(
      {
        success: true,
        visitId,
        score,
      },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  } catch (error: any) {
    console.error('Error registrando visita:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      {
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  }
}

// Habilitar CORS para dominios externos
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