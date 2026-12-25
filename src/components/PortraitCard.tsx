import portrait from '../assets/prashant-profile.webp'

export default function PortraitCard(){
  return <figure className="relative mx-auto w-full max-w-[420px]">
    <div aria-hidden="true" className="portrait-light absolute inset-x-[7%] bottom-[7%] top-[16%] bg-[radial-gradient(ellipse_at_50%_58%,rgba(224,169,109,.2),rgba(224,169,109,.05)_36%,transparent_70%)] blur-2xl"/>
    <div aria-hidden="true" className="absolute bottom-[8%] left-[5%] right-[4%] h-px bg-gradient-to-r from-transparent via-accent/55 to-transparent"/>
    <img src={portrait} width="1254" height="1254" alt="Prashant Thakur" fetchPriority="high" className="portrait-cutout relative z-10 block aspect-square w-full object-contain object-bottom drop-shadow-[0_24px_30px_rgba(0,0,0,.28)]"/>
  </figure>
}
