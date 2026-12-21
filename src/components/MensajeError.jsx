export default function MensajeError({ error }) {
   if (!error) return null
   return <p role="alert" className="max-w-[600px] text-center py-2 px-3 bg-red-200 rounded-lg">{error.message}</p>
}
