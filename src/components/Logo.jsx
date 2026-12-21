const LOGO = "https://vecinosdesierra.com/wp-content/uploads/2018/04/cropped-Logotipo-Asociacion-de-Vecinos-de-Sierra-Asociacion-de-Vecinos-de-Sierra-vecinosdesierra-2.png"

export default function Logo({ className }) {
   return <img className={className} src={LOGO} alt="Asociación de Vecinos de Sierra" />
}
