export const quests = [
  {
    id: 'forge',
    section: 'AI projects',
    reward: 'You lift an ember from beside the anvil. The forge ledger lists experiments in Persian NLP, computer vision, and generative media.',
    records: [
      ['MaralGPT', 'Co-developed a 7B Persian–English instruction model by fine-tuning Mistral with QLoRA. First released in December 2023.', 'maralgpt'],
      ['Persian OCR', 'Generated and labeled Persian digit images and trained YOLOv5 detectors for digits and letters.', 'persian-ocr'],
      ['Mann-E', 'Founded a generative-media platform and developed Stable Diffusion and FLUX fine-tunes. Mann-E continued as a research and business-facing venture after the consumer product closed in 2025.', 'mann-e'],
    ],
  },
  {
    id: 'archive',
    section: 'Ventures',
    reward: 'An ember glows in the archive’s brass lamp. The drawers hold the seals of four ventures.',
    records: [
      ['Azadqalam', 'Built a web-font API for openly licensed Persian typefaces.', 'ventures'],
      ['StrongPC Research Group', 'Started a computer architecture group as a university student, exploring MIPS, Arm, and RISC-V.', 'ventures'],
      ['Haurva Protocol and Jabir Technologies', 'Built DeFi tooling for Haurva. Jabir projects include the J4 processor and the Jypsy Lisp implementation.', 'ventures'],
    ],
  },
  {
    id: 'pass',
    section: 'Experience',
    reward: 'A coal still glows beside the watchtower’s dispatches. They record jobs in augmented reality, backend development, and systems engineering.',
    records: [
      ['ARMo', 'Co-founded an augmented reality startup. 2021–2023.', 'experience'],
      ['E-Seminar and Batna', 'Backend developer at E-Seminar in 2021. Operating System and GNU/Linux Specialist at Batna, 2019–2021.', 'experience'],
      ['Mapna Pars and Miniature Game Studio', 'IT intern at a power plant, 2017–2018. Game sound engineer at Miniature Game Studio in 2017.', 'experience'],
    ],
  },
  {
    id: 'scriptorium',
    section: 'Skills & learning',
    reward: 'You recover an ember from the scribe’s desk. A field manual beside it records tools, teaching, and writing.',
    records: [
      ['Language, vision, and generative AI', 'Python, PyTorch, Transformers, Diffusers, Persian NLP, OCR, YOLOv5, QLoRA, Stable Diffusion, FLUX, and Modal.', 'skills'],
      ['Education and mentoring', 'Islamic Azad University, Central Tehran Branch, 2013–2017. Served as a Logic Circuits teaching assistant and headed the student Board of Mentors.', 'education'],
      ['Technical writing', 'Writes A Beautiful Mind and published a Persian Ruby tutorial and a computer architecture book.', 'writing'],
    ],
  },
];
