const quests = [
  {
    id: 'forge',
    label: 'The Emberforge',
    section: 'AI projects',
    glyph: '♢',
    setup: 'Warm air spills from a smithy cut into the rock. Inside, the keeper has left three pieces of work beside an unlit forge.',
    steps: [
      {
        text: 'A slate above the anvil reads, “Before you can shape the fire, read the marks.” Which of these projects reads Persian digits and letters?',
        options: ['MaralGPT', 'Persian OCR', 'Mann-E'],
        answer: 1,
        hint: 'OCR stands for optical character recognition. Look for that on the slate.',
      },
      {
        text: 'The letters flare and reveal a second line. “Now choose the workshop that shapes images from words.”',
        options: ['Mann-E', 'Persian OCR', 'MaralGPT'],
        answer: 0,
        hint: 'The workshop launched in 2023 as a generative-media platform.',
      },
    ],
    reward: 'The forge catches. Its keeper leaves you a live ember and opens the ledger of AI projects.',
    records: [
      ['MaralGPT', 'Co-developed a 7B Persian–English instruction model by fine-tuning Mistral with QLoRA. First released in December 2023.', 'projects'],
      ['Persian OCR', 'Generated and labeled Persian digit images and trained YOLOv5 detectors for digits and letters.', 'persian-ocr'],
      ['Mann-E', 'Founded a generative-media platform and developed Stable Diffusion and FLUX fine-tunes. Mann-E continued as a research and business-facing venture after the consumer product closed in 2025.', 'mann-e'],
    ],
  },
  {
    id: 'archive',
    label: 'The Rune Archive',
    section: 'Ventures',
    glyph: '◇',
    setup: 'A shaft of daylight crosses the archive floor. Several guild seals have come loose from the catalog. The archivist asks you to return two of them.',
    steps: [
      {
        text: 'The first catalog drawer is marked “Open Persian typefaces, made available to web developers.” Which seal belongs here?',
        options: ['Haurva Protocol', 'StrongPC', 'Azadqalam'],
        answer: 2,
        hint: 'Azadqalam built a web-font API for Persian type.',
      },
      {
        text: 'The second drawer records experiments in MIPS, Arm, and RISC-V. Which research guild left these notes?',
        options: ['Jabir Technologies', 'StrongPC', 'Azadqalam'],
        answer: 1,
        hint: 'The drawer bears the name LadyBug Systems.',
      },
    ],
    reward: 'The archivist clicks the drawers shut and hands you an ember in a brass reading lamp.',
    records: [
      ['Azadqalam', 'Built a web-font API for openly licensed Persian typefaces.', 'ventures'],
      ['StrongPC Research Group', 'Started a computer architecture group as a university student, exploring MIPS, Arm, and RISC-V.', 'ventures'],
      ['Haurva Protocol and Jabir Technologies', 'Built DeFi tooling for Haurva. Jabir projects include the J4 processor and the Jypsy Lisp implementation.', 'ventures'],
    ],
  },
  {
    id: 'pass',
    label: 'The Frostwatch Pass',
    section: 'Experience',
    glyph: '△',
    setup: 'The wind has scattered the watchtower’s dispatches. A keeper huddled by the gate needs help filing them before the next snowfall.',
    steps: [
      {
        text: 'One dispatch describes a Debian-based operating system and infrastructure work. Which employer goes on the spine?',
        options: ['Batna', 'ARMo', 'E-Seminar'],
        answer: 0,
        hint: 'Look for the operating system and GNU/Linux specialist role. That was at Batna.',
      },
      {
        text: 'Two dated dispatches remain. The Mapna Pars internship began in 2017, and ARMo was co-founded in 2021. Which belongs on the earlier shelf?',
        options: ['ARMo', 'Mapna Pars'],
        answer: 1,
        hint: 'The earlier shelf is for the record that started in 2017.',
      },
    ],
    reward: 'The keeper opens the gate and gives you a coal from the watchtower stove. Beyond the pass, you can see the summit.',
    records: [
      ['ARMo', 'Co-founded an augmented reality startup. 2021–2023.', 'experience'],
      ['E-Seminar and Batna', 'Backend developer at E-Seminar in 2021. Operating System and GNU/Linux Specialist at Batna, 2019–2021.', 'experience'],
      ['Mapna Pars and Miniature Game Studio', 'IT intern at a power plant, 2017–2018. Game sound engineer at Miniature Game Studio in 2017.', 'experience'],
    ],
  },
  {
    id: 'scriptorium',
    label: 'The Lantern Scriptorium',
    section: 'Skills & learning',
    glyph: '✧',
    setup: 'The scriptorium smells of pine smoke and ink. A scribe is mending a field manual and asks you to find two missing pages.',
    steps: [
      {
        text: 'The first page explains how to train a model in PyTorch. Which shelf would you search?',
        options: ['Backend and systems', 'Machine learning frameworks', 'Web typography'],
        answer: 1,
        hint: 'PyTorch sits beside Python, Transformers, and Diffusers in the machine learning section.',
      },
      {
        text: 'The second page covers LoRA adapters for FLUX. The scribe remembers it belongs with the tools that create images. Which shelf is that?',
        options: ['Networking', 'Generative AI', 'Audio engineering'],
        answer: 1,
        hint: 'Look for the shelf with Stable Diffusion and FLUX.',
      },
    ],
    reward: 'The scribe stitches the manual back together and presses a warm lantern into your hands. Another ember for the climb.',
    records: [
      ['Language, vision, and generative AI', 'Python, PyTorch, Transformers, Diffusers, Persian NLP, OCR, YOLOv5, QLoRA, Stable Diffusion, FLUX, and Modal.', 'skills'],
      ['Education and mentoring', 'Islamic Azad University, Central Tehran Branch, 2013–2017. Served as a Logic Circuits teaching assistant and headed the student Board of Mentors.', 'education'],
      ['Technical writing', 'Writes A Beautiful Mind and published a Persian Ruby tutorial and a computer architecture book.', 'writing'],
    ],
  },
];
