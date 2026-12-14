// Entries with an illustration appear on the home page. Archive order follows this list.
const projects = [
  {
    title: "The Nervous Nineties",
    category: "Data science",
    repo: "stanford-pai",
    tags: ["Python", "Probability", "Cricket"],
    summary: "Does an ODI batter face a higher risk of dismissal just before reaching a century?",
    detail:
      "I compared deliveries faced in the eighties and nineties across 3,237 one-day internationals. In the 618 matches held back for testing, the dismissal rate per legal ball fell from 2.79% to 1.96%. The comparison describes the pattern without isolating its cause.",
    source: ["Ball-by-ball data from Cricsheet", "https://cricsheet.org/downloads/"],
  },
  {
    title: "The Last Lighthouse",
    category: "Software",
    repo: "code-in-place-x",
    tags: ["Python", "Interactive fiction"],
    summary: "A text adventure about repairing a lighthouse before the tide comes in.",
    detail:
      "Players search eight locations for parts to repair the beacon. Time spent rescuing the keeper leaves fewer turns to guide the boats home. The game runs in a terminal using only the Python standard library.",
  },
  {
    title: "Energy-aware admission control",
    category: "Networks",
    tags: ["Markov models", "Simulation", "Energy"],
    summary: "When can servers go to sleep without dropping too many incoming requests?",
    detail:
      "For this IIT Bombay seminar project, I modeled admission, routing and sleep decisions as a constrained Markov decision process. Across nine simulations of three learned policies, drop rates ranged from 0.83% to 1.13%, below the 10% limit in each run.",
  },
  {
    title: "CognitiveX",
    category: "Machine learning",
    repo: "CognitiveX",
    tags: ["Python", "FastAPI", "LLMs"],
    summary: "A prototype for routing requests across language models and checking the responses.",
    detail:
      "The service selects a model under time and cost constraints, then checks for grounding, privacy and bias in parallel. It can flag an answer, request a revision or block it according to the application’s policy.",
  },
  {
    title: "Parking management",
    category: "Software",
    repo: "vehicle-parking-app-v2",
    tags: ["Flask", "SQLite", "Vue.js"],
    summary: "A web app for finding, reserving and managing parking spaces.",
    detail:
      "Drivers can book a spot and track reservations. Administrators manage lots, and background jobs handle notifications and reporting.",
  },
  {
    title: "Hospital management",
    category: "Software",
    repo: "hospital-management",
    tags: ["Flask", "Vue.js", "Redis", "Celery"],
    summary:
      "A scheduling and treatment app with separate workspaces for doctors, patients and administrators.",
    detail:
      "Doctors manage availability and treatment notes, while patients book appointments and review their visits. Redis caches data and Celery handles background work.",
  },
  {
    title: "Grocery sales analysis",
    category: "Data science",
    repo: "bussiness_data_management",
    tags: ["Inventory", "Sales analysis"],
    summary: "A month of purchases, sales and inventory records from a grocery shop in Howrah.",
    detail:
      "For my IIT Madras capstone, I compared daily purchase prices with sales and stock levels to find opportunities to improve ordering and protect profit margins.",
  },
  {
    title: "Delhi land-use classification",
    category: "Machine learning",
    repo: "ai-sustain",
    tags: ["PyTorch", "Sentinel-2", "Earth observation"],
    summary: "A satellite imagery pipeline for mapping land use across the Delhi airshed.",
    detail:
      "The pipeline groups imagery by location and pairs each patch with its dominant ESA WorldCover class. These labels support supervised training and evaluation of a land-use classifier.",
  },
  {
    title: "Power flow on graphs",
    category: "Machine learning",
    repo: "gnn-powerflow-main",
    tags: ["PyTorch", "Graph neural networks"],
    summary: "A study of how grid topology affects power-flow predictions.",
    detail:
      "This repository explores a comparison between graph neural networks and multilayer perceptrons on a 14-bus electrical grid. The graph model can use connections between buses when estimating voltage and phase.",
  },
  {
    title: "Satellite network optimization",
    category: "Networks",
    repo: "sat-com-constellation",
    tags: ["Reinforcement learning", "LEO", "5G"],
    summary: "A simulation of how low-Earth-orbit satellites choose where to process traffic.",
    detail:
      "This implementation of published research uses a policy network to select a user plane function. It balances transmission delay, energy use and the overhead of moving a session as satellites change position.",
  },
  {
    title: "Audio denoising",
    paper: "paper-Speech",
    category: "Signal processing",
    tags: ["U-Net", "DSP", "Flask"],
    summary: "A comparison of neural and classical methods for cleaning noisy recordings.",
    detail:
      "I trained a U-Net on spectrograms and compared its output with spectral subtraction and Wiener filtering. The toolkit measures signal-to-noise ratio and log-spectral distance, with a Flask interface for processing audio.",
  },
  {
    title: "Batch size trade-offs",
    paper: "paper-Batches",
    category: "Machine learning",
    tags: ["PyTorch", "MNIST", "CIFAR-10"],
    summary: "An experiment on how training batch size affects convergence and generalization.",
    detail:
      "I automated runs across synthetic and image datasets, scaled learning rates with batch size and logged gradient norms. The experiments let me compare training behavior across sharp and flat minima.",
  },
  {
    title: "AstroGrid",
    category: "Networks",
    repo: "astrogrid",
    cover: "astrogrid",
    tags: ["Python", "CuPy", "SGP4"],
    summary: "Tracking up to 30,000 satellites with GPU acceleration and geographic filtering.",
    detail:
      "I used orbital elements and the SGP4 model to calculate satellite positions over time. AstroGrid converts those positions to latitude, longitude and altitude so a user can isolate satellites passing over a chosen region.",
  },
  {
    title: "Deep Unlearning",
    category: "Machine learning",
    repo: "deep_unlearning",
    cover: "unlearning",
    tags: ["PyTorch", "GANs", "Computer vision"],
    summary:
      "Teaching an image classifier to forget elephants while retaining the other 89 animal classes.",
    detail:
      "The experiment uses a generator and discriminator to target the elephant class. I checked how the classifier responded to elephants alongside its accuracy on the remaining animals.",
    figure: "unlearning.png",
  },
  {
    title: "Solar Panel Detection",
    category: "Machine learning",
    repo: "solar_panel_area",
    cover: "solar",
    tags: ["Computer vision", "Satellite imagery"],
    summary: "Locating solar arrays in satellite images and estimating how much ground they cover.",
    detail:
      "This project uses annotated aerial imagery to identify solar installations. The dataset stores bounding boxes in COCO format, linking each panel location to its source image.",
    figure: "Solar.png",
  },
  {
    title: "Drone propulsion analysis",
    category: "Data science",
    repo: "drone_technology",
    tags: ["Python", "Regression"],
    summary: "Estimating thrust and power coefficients for motor and propeller combinations.",
    detail:
      "The project explores how propeller and motor characteristics affect propulsion efficiency and uses experimental data to compare configurations.",
  },
  {
    title: "Vegetation encroachment",
    paper: "paper-Vegetation",
    category: "Machine learning",
    tags: ["SVM", "Remote sensing"],
    figure: "Veg_Encroachment.png",
    summary: "Identifying vegetation that grows too close to infrastructure corridors.",
    detail:
      "I used a support vector machine to classify vegetation near power lines in satellite images. The results highlight stretches of the corridor for closer inspection.",
  },
  {
    title: "Electrical asset life assessment",
    paper: "paper-Assets",
    category: "Data science",
    tags: ["Regression", "Predictive maintenance"],
    figure: "RLA.jpeg",
    summary: "Estimating the remaining life of equipment from changes in asset health.",
    detail:
      "I combined health indicators into an index and modeled the degradation curve over time. The estimates help prioritize inspections for electrical assets such as motors and cables.",
  },
  {
    title: "Quantum sentiment analysis",
    category: "Machine learning",
    tags: ["NLP", "DisCoCat", "Quantum circuits"],
    summary: "Exploring how grammatical structure can inform sentiment classification.",
    detail:
      "I encoded sentence structure with a compositional language model and parameterized quantum circuits. I then compared the classifiers with classical NLP approaches.",
  },
  {
    title: "Lane detection",
    category: "Machine learning",
    tags: ["OpenCV", "Computer vision"],
    summary: "Marking road lanes on a live video feed.",
    detail:
      "The pipeline converts color spaces, detects edges and uses a Hough transform to locate likely lane markings as light and road geometry change.",
  },
  {
    title: "Gesture brightness control",
    category: "Software",
    tags: ["OpenCV", "MediaPipe", "Python"],
    summary: "Adjusting screen brightness by changing the gap between two fingertips.",
    detail:
      "A webcam tracks hand landmarks in real time. The controller maps fingertip distance to a brightness setting and applies it to the display.",
  },
];
