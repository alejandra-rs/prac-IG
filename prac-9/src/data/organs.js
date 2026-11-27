export const organs = {
  mouth: {
    title: "Boca",
    voices: ["mouth1"],
    secondCaptionAt: 4.45,
    captions: ["Este viaje comienza en la boca. Los dientes trituran los alimentos", "y, mezclados con la saliva, que los humedecen, forman el bolo alimenticio."],
    anchor: [0, 76.5, 0.6],
    glowRadius: 5,
  },
  esophagus: {
    title: "Esófago",
    voices: ["esoph1", "esoph2"],
    captions: ["Al tragar, este bolo baja por el esófago.", "Este produce movimientos peristálticos con sus músculos, haciendo llegar el bolo al estómago."],
    anchor: [0, 56, -11.9],
    glowRadius: 4,
  },
  stomach: {
    title: "Estómago",
    voices: ["stom1", "stom2"],
    captions: ["En el estómago se produce la digestión química de los alimentos.", "Los jugos gástricos liberan los nutrientes y forman el quimo."],
    anchor: [3.5, 34, -4],
    glowRadius: 5.5,
  },
  small: {
    title: "Intestino delgado",
    voices: ["small1", "small2"],
    captions: ["El intestino delgado es un tubo muy largo, de unos 7 metros.", "Las vellosidades de sus paredes absorben los nutrientes de los alimentos."],
    anchor: [0.9, 21, -4.5],
    glowRadius: 8,
  },
  large: {
    title: "Intestino grueso",
    voices: ["large1", "large2"],
    captions: ["En el intestino grueso se absorben las vitaminas, la fibra y el agua que quedan.", "Lo que el cuerpo no aprovecha se compacta y se expulsa como heces"],
    anchor: [-8.6, 19.7, -7.3],
    glowRadius: 5,
  },
};

export const bitePath = [
  { organ: "mouth", point: [0, 76.5, 0.6] },
  { point: [0.2, 66, -8.8] },
  { organ: "esophagus", point: [0, 56, -11.9] },
  { point: [0.1, 45, -10.1] },
  { point: [1.5, 39, -7] },
  { organ: "stomach", point: [3.5, 34, -4] },
  { organ: "small", point: [0.9, 21, -4.5] },
  { organ: "large", point: [-8.6, 19.7, -7.3] },
];
