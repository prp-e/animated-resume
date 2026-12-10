# animated-resume

Ashen Reach is an interactive résumé for Muhammadreza Haghiri. Follow four mountain trails, solve short clues, collect the embers, and relight the summit beacon.

- [Play on GitHub Pages](https://prp-e.github.io/animated-resume/)
- [Read the plain résumé](https://prp-e.github.io/animated-resume/resume.html)
- [Original résumé and PDF](https://prp-e.github.io/resume/)

Play with a mouse, touch, or keyboard. Each clue offers a hint and unlimited attempts. The game saves collected embers on the current device. The plain résumé is available immediately and works without JavaScript.

## Run locally

Serve the repository root with `python3 -m http.server 8000`, then open `http://localhost:8000/`. The site uses static HTML, CSS, and JavaScript with no build step. The environment paintings are original, generated for this project.

## Artwork

The built-in ImageGen tool generated the scene art. The final WebP files are in [art/](art/).

<details>
<summary>Opening landscape prompt</summary>

Wide 3:2 cinematic landscape painting for the title screen of an original mountain fantasy adventure, Ashen Reach. A colossal snowy mountain range under an overcast blue-grey dusk sky. At mid to far right, a small medieval Nordic timber village with steep wooden roofs, a handful of amber lanterns in the windows and light chimney smoke. An inviting winding trail leads from lower right through spruce trees to the village. Moody, physically believable painterly atmosphere, layers of fir trees and icy cliffs, color palette deep desaturated green slate and pale blue with warm firelight. The left 45 percent of the composition should be dark and low-detail tree shadow and mountain shadow so light typography can be overlaid by the website, while the right 55 percent must hold the beautiful primary view of the village and mountains. Wide environmental framing, no foreground characters. Original scenery. No writing or UI, no lettering or graphics, no logos or watermarks.

</details>

<details>
<summary>Location artwork prompt</summary>

Create one 1536 by 1024 landscape contact sheet of SIX separate cinematic video-game environment paintings, arranged in EXACTLY three equal-width columns and two equal-height rows in a perfect edge-to-edge rectangular grid. Absolutely no margins, gutters, frames, labels, letters, text, watermarks, logos, characters, interface or icons. Every cell must compose as its own independent wide 3:2 landscape and meet at straight edges. Original grounded Nordic mountain fantasy world called Ashen Reach. Rich painterly realism, atmospheric depth, subtle grain, carefully placed natural light. Top left: huge snowy mountain and a timber village in pines, warm dusk windows, winding path in foreground. Top center: ancient dwarfless stone smithy carved into a mountainside, basalt arch, hot ember light, snowy pines. Top right: lofty archive of stone and stained wood, books and stream of warm sun through a tall window. Bottom left: icy deep mountain pass with a distant old stone watchtower, cool blue twilight, touches of warm lantern light. Bottom center: warm secluded medieval scriptorium, parchment, leaded windows, green moss and firelight. Bottom right: mountaintop beacon tower, enormous golden fire above the clouds, spruce branches, sweeping valley and dawn. Visual references are Nordic landscapes and medieval European vernacular architecture; all setting elements original. Each image should look like a beautiful playable adventure location.

</details>
