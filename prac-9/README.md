# Práctica 9 - El Sistema Digestivo
## [Alejandra Rodríguez Silva](https://github.com/alejandra-rs)

<p align="center">
  <a href="https://youtu.be/yniPiJQUU_M"><img src="./doc/video.gif" alt="Vídeo del Sistema Digestivo"></a>
  <br>
  <sub><i><a href="https://youtu.be/yniPiJQUU_M">↑ Enlace al vídeo en YouTube</a></i></sub>
</p>

_**El Sistema Digestivo**_ es un cortometraje realizado con `three.js`, en el que se sigue el recorrido de los alimentos por el sistema digestivo. Este vídeo busca ser divulgativo y educativo, por lo que se incluyen explicaciones y sonidos que acompañan al material visual. Este programa se ha desarrollado como novena práctica de la asignatura _Informática Gráfica_. _[`Enlace a la aplicación en CodeSandbox`](https://codesandbox.io/p/sandbox/github/alejandra-rs/prac-IG/tree/main/prac-9)_.

## Índice

- [Guía de uso](#guía-de-uso)
  - [Inicio](#inicio)
  - [Escenas](#escenas)
- [Implementación](#implementación)
  - [Animación con tween.js](#animación-con-tweenjs)
  - [Físicas con ammo.js](#físicas-con-ammojs)
  - [three.js](#threejs)
- [Estructura del código](#estructura-del-código)
- [Fuentes](#fuentes)
- [Uso de inteligencia artificial](#uso-de-inteligencia-artificial)


## Guía de uso

### Inicio

<p align="center"><img src="./doc/start.png" alt="Inicio"></p>

En la pantalla de inicio se muestra el título sobre un modelo del sistema digestivo. La animación comienza al pulsar `Haz clic para empezar`.

El botón `Grabar` (esquina inferior derecha) activa la grabación. Si está activado al empezar, se graba el cortometraje completo (imagen y sonido) y, al terminar, se descarga como `digestion_short.webm`.

### Escenas

El cortometraje se compone de una serie de escenas:

<table>
  <tr>
    <td colspan="2" width="33%" valign="top">
      <p align="center"><b>1. Boca</b></p>
      <p align="center"><img src="./doc/mouth.png" width="250" alt="Boca"></p>
    </td>
    <td colspan="2" width="33%" valign="top">
      <p align="center"><b>2. Esófago</b></p>
      <p align="center"><img src="./doc/esophagus.png" width="250" alt="Esófago"></p>
    </td>
    <td colspan="2" width="33%" valign="top">
      <p align="center"><b>3. Estómago</b></p>
      <p align="center"><img src="./doc/stomach.png" width="250" alt="Estómago"></p>
    </td>
  </tr>
  <tr>
    <td colspan="3" width="33%" valign="top">
      <p align="center"><b>4. Intestino delgado</b></p>
      <p align="center"><img src="./doc/small-intestine.png" width="250" alt="Intestino delgado"></p>
    </td>
    <td colspan="3" width="33%" valign="top">
      <p align="center"><b>5. Intestino grueso</b></p>
      <p align="center"><img src="./doc/large-intestine.png" width="250" alt="Intestino grueso"></p>
    </td>
  </tr>
</table>


## Implementación

Para esta práctica, se han implementado las siguientes funcionalidades:

### Animación con `tween.js`

- **Secuencia** (`/engine/tweens.js`, `/story.js`): en lugar de encadenar los _tweens_ con `chain`, estos se envuelven en promesas, esperando por ellas asíncronamente. Esto permite asegurar que se espera tiempo suficiente para finalizar la narración de cada etapa.
- **`onUpdate`:** anima elementos como la mandíbula, el recorrido de los alimentos o la comida deshaciéndose.
- **`repeat(Infinity)` y `onRepeat`:** utilizados en las animaciones infinitas, como las ondas del esófago y el balanceo del estómago.
- **`stop`:** permite parar la animación del estómago y sustituir los textos.
- **_Easing_:** según el efecto requerido para la vista, se usan `Cubic`, `Quadratic`, `Sinusoidal` y `Back`.

### Físicas con `ammo.js`

Las físicas se utilizan y calculan en la escena del estómago (`/engine/physics.js`, `/closeups/stomach/`):

- **`btDiscreteDynamicsWorld`:** genera el mundo en ammo y configura la simulación.
- **`btCompoundShape` y `btBoxShape`:** forman el recipiente del estómago, uniendo cajas para formar una elipse. Se definen como un cuerpo cinemático, pudiendo así afectar a los objetos dinámicos de forma estática.
- **`btSphereShape`:** utilizado para los trozos de alimentos, y junto con `MarchingCubes` para simular el líquido para simular el líquido.
- **`setLinearVelocity`:** permite impulsar el líquido y los trozos de alimentos, así como generar salpicaduras.
- **`removeRigidBody`:** elimina de la simulación los trozos de alimentos una vez digeridos.

### `three.js`

#### Modelos y animación

- **`GLTFLoader`:** carga los modelos del sistema digestivo, la boca y la tostada.
- **`AnimationMixer`** (`/closeups/mouth/`): anima la lengua y la mandíbula para generar la masticación. Se controla el tiempo con un `tween`.
- **`SkinnedMesh`, `Bone` y `Skeleton`** (`/closeups/villi.js`): vellosidades articuladas del intestino delgado (simulando los gusanos del enunciado de la asignatura).
- **Deformación de vértices:** utilizado en las paredes del esófago y del estómago, para generar formas más naturales.
- **Geometría generada:** parte de los modelos (paladar e intestino grueso) se generan para adaptarse a la animación requerida. En el caso del paladar, para permitir una mejor vista de la mordida; y, en el intestino grueso, se deforma un cilindro en pliegues, para construirlo.
- **`CatmullRomCurve3`** (`/scene/bite.js`): se define la trayectoria de los alimentos con este método, para ubicarse correctamente sobre los órganos indicados y permitir un movimiento suave.

#### Materiales

- **`MarchingCubes`** (`/closeups/liquid.js`): utilizado para modelar los líquidos y materiales blandos. De esta forma, se generan una serie de bolas que se unifican al estar en proximidad.
- **`MeshPhysicalMaterial`:** para dar un aspecto húmedo a los líquidos, se utilizan las propiedades `clearcoat` (además de `transmission` para la saliva). Asimismo, se incluye un `RoomEnvironment` procesado con `PMREMGenerator` para generar los reflejos sobre los materiales.
- **`onBeforeCompile`:** se añaden dinámicamente líneas al shader de fragmento del sistema. Esto permite, por ejemplo, resaltar el órgano seleccionado.

#### Cámaras y luces

- **`PerspectiveCamera`** (`/scene/camera.js`): realiza los planos de la vista principal. Esto permite seguir a los alimentos en su recorrido por el sistema digestivo, y apartar al cuerpo al abrir una vista ampliada.
- **`WebGLRenderTarget`** (`/closeups/closeupCircle.js`): las escenas ampliadas se renderizan con su propia cámara. Estas escenas se dibujan sobre una textura y se muestran sobre un círculo.
- **`OrthographicCamera` y `CanvasTexture`** (`/captions/`): permiten generar textos y ubicarlos durante la animación.
- **Luces:** `HemisphereLight` y `DirectionalLight` en todas las vistas, `SpotLight` para destacar el órgano actual y `PointLight` en la boca y el colon.

#### Sonido

- **`AudioListener`, `Audio` y `AudioLoader`** (`/engine/audio.js`): permiten añadir la narración y los sonidos a la animación.
- **`MediaRecorder`:** permite grabar un vídeo de la animación completa, combinando imagen y sonido (función `captureStream`).

## Estructura del código

```bash
src/
├── index.html, index.css
├── index.js
├── input.js                    # Botones para empezar y grabar
├── story.js                    # Guion de la animación
├── data/                       # Datos, textos y ajustes
│   └── ...
├── engine/                     # Herramientas generales
│   ├── stage.js                # Escena, renderizador y luces
│   ├── tweens.js               # Animaciones
│   ├── audio.js                # Sonido y grabación
│   └── physics.js              # Configuración de ammo.js
├── scene/                      # Vista principal
│   ├── body.js                 # Modelo del cuerpo y resaltado
│   ├── bite.js                 # Trayectoria de los alimentos
│   └── camera.js               # Planos y seguimiento
├── captions/                   # Textos sobre la imagen
├── closeups/                   # Vistas ampliadas
│   ├── mouth/, stomach/, colon/
│   ├── esophagus.js, villi.js
│   └── ...
├── models/
└── sounds/
```

## Fuentes

### Contenido

- **El Blog de tu Bebé (2019), [*Aparato digestivo para niños; explicado paso a paso*](https://www.elblogdetubebe.com/aparato-digestivo-para-ninos-explicado-paso-paso/)**.
- **Wikipedia, [*Intestino delgado*](https://es.wikipedia.org/wiki/Intestino_delgado)** (CC BY-SA 4.0).

### Modelos 3D

- [Digestive-system](https://sketchfab.com/3d-models/digestive-system-2db2c9090e1d4e1891826958398d324f) de Genesis1, licencia [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/).
- [Toon Rigged Mouth & Teeth](https://sketchfab.com/3d-models/toon-rigged-mouth-teeth-c1176223fba14c60a9575c04bc1b3889) de MythicaI, licencia [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). Se ha modificado con [glTF-Transform](https://github.com/donmccurdy/glTF-Transform), retirando las dentaduras, objetos y animaciones que no se usan.
- [Stylized Eggs and Toast](https://sketchfab.com/3d-models/stylized-eggs-and-toast-e8ca4149b2bf467ab19753902e230a1b) de Reidicus, licencia [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/).

### Sonidos

- **_Crunch_:** Sound Effect by [freesound_community](https://pixabay.com/users/freesound_community-46691455/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=108204) from [Pixabay](https://pixabay.com//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=108204).
- **_Gulp_:** Sound Effect by [freesound_community](https://pixabay.com/users/freesound_community-46691455/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=81103) from [Pixabay](https://pixabay.com/sound-effects//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=81103).
- **_Gurgle_:** Sound Effect by [freesound_community](https://pixabay.com/users/freesound_community-46691455/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=54710) from [Pixabay](https://pixabay.com/sound-effects//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=54710).
- **Narración:** voz propia.

### Documentación y ejemplos

- Ejemplos de la asignatura, en particular `script_45_ammo.js` (físicas) y `script_47_gusano.js` (estructuras articuladas).
- [three.js](https://threejs.org/)
- [Marching cubes (ejemplo de three.js)](https://threejs.org/examples/#webgl_marchingcubes)
- [tween.js](https://github.com/tweenjs/tween.js)
- [ammo.js](https://github.com/kripken/ammo.js) y [ammojs-typed](https://github.com/giniedp/ammojs-typed)

## Uso de inteligencia artificial

Se ha utilizado _Claude_ durante el desarrollo de la práctica, para:

- Estructurar los datos del cortometraje y localizar, a partir del modelo, los puntos de cada órgano.

  <details>
  <summary><i>Conversación</i></summary>
  <br>

  > Could you please group the consts that are everywhere in a common src/data/ folder? Please separate them by responsibility, no 200-line code files. I am also missing the coordinates of the animation's stationary points, if you could compute them based on the model. Maybe put it in an organs.js file inside the folder I mentioned. The final structure would be something like so:
  >
  > data/  
  > - organs.js  
  > - scenes.js  
  >
  > And have the json-like variables inside.

  **Claude:**

  The settings now live in **`src/data/`**, grouped much as you suggested.:

  | File | What's in it |
  |---|---|
  | `film.js` | title, your name, intro line, fonts, caption layout, sound names, video file name |
  | `organs.js` | each organ's name, captions, position and glow, plus the bite's route |
  | `scene.js` | the main body view: model size, camera shots, lights, chewing rhythm |
  | `closeups.js` | the circle, and the sizes, colours, speeds and physics of each close-up |

  [...]
  </details>

- Manipular los modelos 3D, especialmente el de la boca, en el que había que seleccionar los dientes correctos.

  <details>
  <summary><i>Conversación</i></summary>
  <br>

  **User:**

  > I just put the mouth model for my digestive system, It's in src/models as mouth.glb.
  >
  > Could you please configure the model to put the whiter teeth please? I've seen in Sketchfab that you can choose from different types of teeth.

  **Claude:**

  The toon mouth is in, using the whitest teeth in the kit. 
  
  The model comes with several sets. I kept its regular adult set, the plain white one, and hid the rest (plaque, implants, gold teeth, fangs and the loose props like the coin and toy car).

  [...]
  </details>

Además, en la redacción del código, se ha utilizado el autocompletado de _Visual Studio Code_.