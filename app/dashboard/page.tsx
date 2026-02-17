
// app/dashboard/page.tsx
 'use client'

 import { useEffect, useState } from 'react'
 //import { supabase } from '@/lib/supabase'

 interface Stats {
   visitasHoy: number
   ganadoHoy: number
   balanceTotal: number
 }

 export default function Dashboard() {
   const [stats, setStats] = useState<Stats>({
     visitasHoy: 0,
     ganadoHoy: 0,
     balanceTotal: 0,
   })
   const [clientId, setClientId] = useState('CLIENTE_123') // Obtener del auth

  /* useEffect(() => {
     cargarStats()
   }, [])
*/
/*   async function cargarStats() {
     // 1. Obtener cliente
     const { data: cliente } = await supabase
       .from('clientes')
       .select('*')
       .eq('client_id', clientId)
       .single()

     if (!cliente) return
     // 2. Visitas de hoy
     const hoy = new Date()
     hoy.setHours(0, 0, 0, 0)

     const { data: visitasHoy } = await supabase
       .from('visitas')
       .select('amount_paid')
       .eq('cliente_id', cliente.id)
       .gte('created_at', hoy.toISOString())
       .eq('status', 'APROBADA')

     const totalVisitas = visitasHoy?.length || 0
     const totalGanado = visitasHoy?.reduce((sum, v) => sum + Number(v.amount_paid), 0) || 0

     setStats({
       visitasHoy: totalVisitas,
       ganadoHoy: totalGanado,
       balanceTotal: Number(cliente.balance),
     })
   }*/

   const codigoInstalacion = `<!-- AdTracker Code -->
 <script>
   (function() {
     var s = document.createElement('script');
     s.src = 'https://tudominio.com/widget.js?id=${clientId}';
     s.async = true;
     document.head.appendChild(s);
   })();
 </script>`

   return (
     <div className="max-w-6xl mx-auto p-6">
       <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

       <div className="grid grid-cols-3 gap-6 mb-8">
         <div className="bg-white p-6 rounded-lg shadow">
           <h3 className="text-gray-500 text-sm">Visitas Hoy</h3>
           <p className="text-4xl font-bold">{stats.visitasHoy}</p>
         </div>

         <div className="bg-white p-6 rounded-lg shadow">
           <h3 className="text-gray-500 text-sm">Ganado Hoy</h3>
           <p className="text-4xl font-bold">${stats.ganadoHoy.toFixed(2)}</p>
         </div>

         <div className="bg-white p-6 rounded-lg shadow">
           <h3 className="text-gray-500 text-sm">Balance Total</h3>
           <p className="text-4xl font-bold">${stats.balanceTotal.toFixed(2)}</p>
         </div>
       </div>

       <div className="bg-white p-6 rounded-lg shadow">
         <h2 className="text-xl font-bold mb-4">Código de Instalación</h2>
         <p className="text-gray-600 mb-4">
           Copia este código y pégalo en tu sitio antes del cierre de &lt;/body&gt;
         </p>

         <pre className="bg-gray-100 p-4 rounded overflow-x-auto">
           <code>{codigoInstalacion}</code>
         </pre>

         <button
           onClick={() => {
             navigator.clipboard.writeText(codigoInstalacion)
             alert('¡Código copiado!')
           }}
           className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
         >
           📋 Copiar Código
         </button>
       </div>
     </div>
   )
 }
