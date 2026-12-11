import { Sticker } from '../types/curriculum';

export const STICKERS: Sticker[] = [
  // Mundo 1: Selva
  { id: 'st-bee', worldId: 'jungle', name: 'Abeja Zumba', emoji: '🐝', phrase: '¡Bzzz! La abeja empieza con A.' },
  { id: 'st-elephant', worldId: 'jungle', name: 'Elefante Tito', emoji: '🐘', phrase: '¡Trompeta feliz! Elefante empieza con E.' },
  { id: 'st-bear', worldId: 'jungle', name: 'Oso Goloso', emoji: '🐻', phrase: '¡Hola amigo! Oso empieza con O.' },
  { id: 'st-monkey', worldId: 'jungle', name: 'Mono Saltarín', emoji: '🐒', phrase: '¡Qué bien pescas las vocales!' },
  { id: 'st-lion', worldId: 'jungle', name: 'León Lector', emoji: '🦁', phrase: '¡Roooar! ¡Dominas todas las vocales!' },
  { id: 'st-pencil-jungle', worldId: 'jungle', name: 'Lápiz de la Selva', emoji: '✏️', phrase: '¡Qué bonito trazaste las vocales!' },

  // Mundo 2: Dinosaurios
  { id: 'st-trex', worldId: 'dinosaurs', name: 'Dino Memo', emoji: '🦖', phrase: '¡Ma, me, mi, mo, mu! ¡Excelente!' },
  { id: 'st-bronto', worldId: 'dinosaurs', name: 'Dino Pipo', emoji: '🦕', phrase: '¡Pa, pe, pi, po, pu! ¡Súper!' },
  { id: 'st-egg', worldId: 'dinosaurs', name: 'Huevo Sorpresa', emoji: '🥚', phrase: '¡Sa, se, si, so, su! ¡Lo lograste!' },
  { id: 'st-palm', worldId: 'dinosaurs', name: 'Dino Explorador', emoji: '🌴', phrase: '¡Ya lees sílabas con L y T!' },
  { id: 'st-volcano', worldId: 'dinosaurs', name: 'Rey del Valle', emoji: '🌋', phrase: '¡Eres un campeón de las sílabas!' },
  { id: 'st-dino-art', worldId: 'dinosaurs', name: 'Dino Artista', emoji: '🎨', phrase: '¡Trazaste la M, P y S como un artista!' },

  // Mundo 3: Espacio
  { id: 'st-rocket', worldId: 'space', name: 'Cohete Veloz', emoji: '🚀', phrase: '¡Tres, dos, uno, despegue!' },
  { id: 'st-moon', worldId: 'space', name: 'Luna Brillante', emoji: '🌙', phrase: '¡Leíste palabras hasta la luna!' },
  { id: 'st-alien', worldId: 'space', name: 'Amigo Estelar', emoji: '👽', phrase: '¡Hola terrícola! ¡Qué bien lees!' },
  { id: 'st-planet', worldId: 'space', name: 'Planeta Mágico', emoji: '🪐', phrase: '¡Las palabras largas son fáciles para ti!' },
  { id: 'st-astronaut', worldId: 'space', name: 'Capitán Galáctico', emoji: '👨‍🚀', phrase: '¡Misión espacial cumplida!' },
  { id: 'st-mic-space', worldId: 'space', name: 'Voz Galáctica', emoji: '🎤', phrase: '¡Tu voz se escuchó hasta las estrellas!' },

  // Mundo 4: Reino Mágico
  { id: 'st-wand', worldId: 'magic', name: 'Varita de Luz', emoji: '🪄', phrase: '¡Abracadabra! ¡Lees frases completas!' },
  { id: 'st-castle', worldId: 'magic', name: 'Castillo Real', emoji: '🏰', phrase: '¡Bienvenido al castillo de los lectores!' },
  { id: 'st-dragon', worldId: 'magic', name: 'Tito el Dragón', emoji: '🐉', phrase: '¡Gracias por leer mi cuento!' },
  { id: 'st-crown', worldId: 'magic', name: 'Corona de Gran Lector', emoji: '👑', phrase: '¡Eres un súper lector increíble!' },

  // Mundo 5: Isla de las Rimas y Letras
  { id: 'st-drum', worldId: 'island', name: 'Tambor Marino', emoji: '🥁', phrase: '¡Qué buen ritmo tienes con las sílabas!' },
  { id: 'st-music', worldId: 'island', name: 'Cangrejo Cantor', emoji: '🦀', phrase: '¡Las rimas suenan súper divertidas!' },
  { id: 'st-parrot', worldId: 'island', name: 'Loro Pirata', emoji: '🦜', phrase: '¡Ya conoces la R, B, C y F!' },
  { id: 'st-whale', worldId: 'island', name: 'Ballena Sabia', emoji: '🐳', phrase: '¡Dominas la Ñ, CH y LL!' },
  { id: 'st-treasure', worldId: 'island', name: 'Tesoro del Memorama', emoji: '💎', phrase: '¡Qué memoria tan brillante tienes!' },
  { id: 'st-captain', worldId: 'island', name: 'Capitán de la Isla', emoji: '🏴‍☠️', phrase: '¡Conquistaste la Isla de las Rimas!' },
];

export function getStickerById(id: string): Sticker | undefined {
  return STICKERS.find((s) => s.id === id);
}
