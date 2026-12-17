export interface Photo {
  src: string
  thumbnail?: string
  alt: string
  caption: string
}

export type Extra =
  | { type: 'photos'; ids: string[] }
  | { type: 'coupon'; title: string; detail: string }
  | { type: 'memories' }
  | { type: 'song' }
  | { type: 'final' }

export interface Day {
  phrase: string
  extra?: Extra
}

export const calendar = {
  year: 2026,
  // Fecha de inicio en formato AAAA-MM-DD. También se puede elegir en Tiempo juntos.
  togetherSince: '2026-05-01',
  to: 'Mi amor',
  from: 'Con todo mi amor',
  welcome: '24 días, 24 razones para recordarte cuánto te amo. Esta Navidad quiero regalarte algo diferente: un pedacito de mi corazón cada día. ❤️',
  locked: 'Paciencia, mi amor, todavía falta un poquito para tu sorpresa',
  song: {
    title: 'Melodía de Navidad',
    src: '/media/melodia-de-navidad.wav',
  },
  photos: {
    comienzo: {
      src: '/media/bajo-el-arbol.jpg',
      thumbnail: '/media/thumbs/bajo-el-arbol.webp',
      alt: 'Selfie de los dos bajo un árbol',
      caption: 'Una tarde contigo',
    },
    aventura: {
      src: '/media/besos-entre-flores.jpg',
      thumbnail: '/media/thumbs/besos-entre-flores.webp',
      alt: 'Los dos besándose frente a un estanque en un jardín',
      caption: 'Besos entre flores',
    },
    favorita: {
      src: '/media/fotos-de-cabina.jpg',
      thumbnail: '/media/thumbs/fotos-de-cabina.webp',
      alt: 'Dos tiras de fotos de cabina con poses de los dos',
      caption: 'Nuestras fotos de cabina',
    },
    abrazo: {
      src: '/media/abrazo-en-el-pasto.jpg',
      thumbnail: '/media/thumbs/abrazo-en-el-pasto.webp',
      alt: 'Los dos abrazados sobre el pasto',
      caption: 'Abrazados al sol',
    },
    espejo: {
      src: '/media/beso-en-el-espejo.jpg',
      thumbnail: '/media/thumbs/beso-en-el-espejo.webp',
      alt: 'Los dos besándose frente al espejo',
      caption: 'Un beso frente al espejo',
    },
    camisetas: {
      src: '/media/camisetas-a-juego.jpg',
      thumbnail: '/media/thumbs/camisetas-a-juego.webp',
      alt: 'Los dos abrazados con camisetas blancas a juego',
      caption: 'Con la misma camiseta',
    },
  } satisfies Record<string, Photo>,
  memories: [
    { title: 'El comienzo de todo', text: 'Me gusta pensar en el día en que coincidimos y en todo lo que vino después.' },
    { title: 'Esas risas que se contagian', text: 'Me quedo con las risas de cualquier tarde, de esas que nos hacen perder el hilo de lo que estábamos hablando.' },
    { title: 'Lo cotidiano contigo', text: 'Me encanta que hasta un rato sin planes pueda convertirse en un recuerdo cuando estamos juntos.' },
  ],
  final: {
    letter: [
      'Mi amor, durante estos días quise dejarte por escrito algunas de las cosas que a veces pienso y se me olvida decir en voz alta. Me encanta hacer planes contigo y también me encanta cuando nos quedamos juntos sin hacer nada.',
      'Para el año que viene me gustaría que tuviéramos más fotos improvisadas, más sobremesas largas y más tiempo para contarnos cómo nos fue el día. Gracias por hacerme un lugar en tu vida.',
    ],
    photos: ['comienzo', 'espejo', 'aventura', 'camisetas', 'favorita', 'abrazo'],
    message: 'No quiero que seas solamente mi regalo de Navidad. Quiero que seas mi compañera de aventuras, mi lugar seguro y mi persona favorita durante todos los años que vengan. Te amo, mi vida',
  },
  days: [
    { phrase: 'Si pudiera volver a elegir a alguien para compartir mi vida, te elegiría a ti una y mil veces.' },
    { phrase: 'Desde que llegaste a mi vida, hasta los días más simples se volvieron especiales.' },
    { phrase: 'Mi lugar favorito en el mundo siempre será a tu lado.', extra: { type: 'photos', ids: ['comienzo'] } },
    { phrase: 'No necesito una vida perfecta, solo una vida en la que estés tú.' },
    { phrase: 'Tu sonrisa tiene esa magia de arreglar mis días sin siquiera intentarlo.', extra: { type: 'coupon', title: 'Abrazos y besos', detail: 'Canjeable por todos los abrazos y besos que quieras, cuando tú quieras.' } },
    { phrase: 'Eres mi pensamiento favorito antes de dormir y mi primera alegría al despertar.' },
    { phrase: 'Qué bonito fue coincidir contigo en un mundo tan grande.', extra: { type: 'memories' } },
    { phrase: 'Abrázame fuerte, que ahí es donde quiero quedarme.', extra: { type: 'photos', ids: ['abrazo'] } },
    { phrase: 'Me enamora tu forma de ser, incluso esos pequeños detalles que tú no notas.' },
    { phrase: 'Si la felicidad tuviera un nombre, para mí llevaría el tuyo.', extra: { type: 'coupon', title: 'Una cita romántica', detail: 'Reservemos una noche para los dos. Tú eliges el día y yo preparo la sorpresa.' } },
    { phrase: 'Gracias por existir y por hacer que mi vida sea más bonita.' },
    { phrase: 'Contigo aprendí que el hogar no siempre es un lugar, a veces es una persona.', extra: { type: 'photos', ids: ['aventura'] } },
    { phrase: 'Quiero seguir coleccionando recuerdos, risas y aventuras contigo.' },
    { phrase: 'Incluso en mis días difíciles, pensar en ti me hace sonreír.', extra: { type: 'song' } },
    { phrase: 'No sabes lo afortunado que me siento de poder llamarte mi amor.' },
    { phrase: 'Ojalá pudieras verte con mis ojos para entender lo maravillosa que eres.', extra: { type: 'photos', ids: ['espejo'] } },
    { phrase: 'De todos los regalos que me ha dado la vida, tú eres mi favorito.', extra: { type: 'coupon', title: 'Una noche de películas', detail: 'Tú eliges la película. Yo pongo las cabritas y la manta para ver la función juntos.' } },
    { phrase: 'Quiero estar contigo en los días extraordinarios y también en los más aburridos.', extra: { type: 'photos', ids: ['camisetas'] } },
    { phrase: 'No importa cuánto tiempo pase, quiero seguir conquistándote cada día.' },
    { phrase: 'Mi parte favorita del futuro es imaginarte en él.', extra: { type: 'photos', ids: ['aventura', 'favorita'] } },
    { phrase: 'Te amo por quien eres y por lo feliz que me hace compartir mi vida contigo.' },
    { phrase: 'Si cada estrella representara una razón por la que te amo, el cielo no sería suficiente.' },
    { phrase: 'Mañana es Nochebuena, pero mi mejor regalo llegó el día en que te conocí.' },
    { phrase: 'Feliz Navidad, mi amor. Mi mayor deseo es seguir compartiendo la vida contigo, creciendo juntos y creando recuerdos que duren para siempre. Te amo muchísimo.', extra: { type: 'final' } },
  ] satisfies Day[],
}
