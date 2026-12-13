

export const groupNames = Object.freeze({
  chest: "Peito", back: "Costas", shoulders: "Ombros", arms: "Braços", quads: "Quadríceps",
  posterior: "Posterior de coxa", glutes: "Glúteos", calves: "Panturrilhas", core: "Abdômen",
});

export const equipmentLabels = Object.freeze({
  wall: "Parede firme", chair: "Cadeira estável", dumbbells: "Halteres", bench: "Banco fixo",
  chestPress: "Máquina de supino", inclinePress: "Máquina de supino inclinado", rowMachine: "Máquina de remada com apoio",
  cable: "Polia ajustável", straightBar: "Barra reta para polia", neutralHandle: "Pegador neutro para polia",
  rope: "Corda para polia", legPress: "Leg press", hack: "Máquina hack", legExtension: "Cadeira extensora",
  lyingLegCurl: "Mesa flexora", seatedLegCurl: "Cadeira flexora", hipThrust: "Máquina para elevação de quadril",
  standingCalfMachine: "Máquina para panturrilha em pé", seatedCalfMachine: "Máquina para panturrilha sentada",
  shoulderPress: "Máquina de desenvolvimento", lateralRaiseMachine: "Máquina de elevação lateral",
  bicepsMachine: "Máquina de rosca", treadmill: "Esteira", stationaryBike: "Bicicleta ergométrica", elliptical: "Elíptico",
});

const equipmentByExercise = {
  "supino-na-maquina": ["chestPress"],
  "supino-inclinado-na-maquina": ["inclinePress"],
  "flexao-na-parede": ["wall"],
  "flexao-na-parede-com-pes-mais-afastados": ["wall"],
  "remada-na-maquina-com-apoio-de-peito": ["rowMachine"],
  "remada-baixa-no-cabo": ["cable", "neutralHandle"],
  "remada-unilateral-com-halter": ["dumbbells", "bench"],
  "remada-isometrica-na-parede": ["wall"],
  "puxada-frontal-na-polia": ["cable", "straightBar"],
  "puxada-neutra-na-polia": ["cable", "neutralHandle"],
  "leg-press": ["legPress"],
  "agachamento-no-hack": ["hack"],
  "sentar-e-levantar-da-cadeira": ["chair"],
  "agachamento-com-toque-na-cadeira": ["chair"],
  "cadeira-extensora": ["legExtension"],
  "extensao-de-joelhos-sentado-sem-peso": ["chair"],
  "mesa-flexora": ["lyingLegCurl"],
  "cadeira-flexora": ["seatedLegCurl"],
  "dobradica-de-quadril-com-toque-na-parede": ["wall"],
  "elevacao-de-quadril-na-maquina": ["hipThrust"],
  "elevacao-de-quadril-no-banco-sem-peso": ["bench"],
  "panturrilha-em-pe-na-maquina": ["standingCalfMachine"],
  "panturrilha-sentada-na-maquina": ["seatedCalfMachine"],
  "elevacao-de-calcanhares-com-apoio-na-parede": ["wall"],
  "elevacao-de-calcanhares-sentado": ["chair"],
  "desenvolvimento-de-ombros-na-maquina": ["shoulderPress"],
  "elevacao-lateral-na-maquina": ["lateralRaiseMachine"],
  "rosca-de-biceps-na-maquina": ["bicepsMachine"],
  "rosca-de-biceps-no-cabo": ["cable", "straightBar"],
  "triceps-na-polia-com-corda": ["cable", "rope"],
  "triceps-na-polia-com-barra": ["cable", "straightBar"],
  "prancha-na-parede": ["wall"],
  "prancha-de-antebracos-na-parede": ["wall"],
  "caminhada-na-esteira": ["treadmill"],
  "bicicleta-ergometrica": ["stationaryBike"],
  "eliptico": ["elliptical"],
};

const instructionGuides = {
  press: {
    description: "Movimento de empurrar para trabalhar peito, ombros e tríceps.",
    finish: "Estenda os braços com controle. Retorne à posição inicial sem deixar os cotovelos abrirem demais.",
    mistakes: ["Elevar os ombros em direção às orelhas.", "Deixar os punhos perderem o alinhamento."],
  },
  row: {
    description: "Tração horizontal para trabalhar costas e braços.",
    finish: "Puxe em direção às costelas e devolva a carga devagar, mantendo a posição estável.",
    mistakes: ["Usar balanço do tronco para ganhar impulso.", "Encolher os ombros ao puxar."],
  },
  proneRow: {
    description: "Tração sem carga para praticar o controle da parte superior das costas.",
    finish: "Eleve os braços o suficiente para contrair as costas e baixe-os devagar.",
    mistakes: ["Erguer a cabeça para olhar à frente.", "Arquear a lombar para ganhar altura."],
  },
  wallRow: {
    description: "Contração isométrica da parte superior das costas.",
    finish: "Sustente uma tensão leve a moderada respirando normalmente. Relaxe antes de repetir.",
    mistakes: ["Prender a respiração.", "Deixar a cabeça avançar ou encolher os ombros."],
  },
  pulldown: {
    description: "Tração vertical para trabalhar principalmente as costas.",
    finish: "Conduza a alça à frente do corpo e deixe os braços retornarem com controle.",
    mistakes: ["Levar a barra para trás da nuca.", "Ganhar impulso inclinando o tronco."],
  },
  squat: {
    description: "Flexão e extensão de joelhos e quadris para trabalhar pernas e glúteos.",
    finish: "Empurre a superfície de apoio com os pés e volte com controle.",
    mistakes: ["Perder o contato dos calcanhares com o apoio.", "Deixar os joelhos cederem para dentro."],
  },
  kneeExtension: {
    description: "Extensão de joelho para trabalhar a frente da coxa.",
    finish: "Estenda os joelhos até uma amplitude confortável e baixe as pernas devagar.",
    mistakes: ["Levantar o quadril para fazer força.", "Impulsionar os pés ou travar os joelhos."],
  },
  hamstringCurl: {
    description: "Flexão de joelho para trabalhar a parte posterior da coxa.",
    finish: "Mantenha a posição do quadril e retorne devagar até o início.",
    mistakes: ["Erguer o quadril do apoio.", "Soltar a carga rapidamente no retorno."],
  },
  hinge: {
    description: "Dobradiça de quadril para treinar a parte posterior da coxa e os glúteos.",
    finish: "Volte a ficar em pé pela extensão do quadril, sem forçar a região lombar.",
    mistakes: ["Arredondar a coluna para descer mais.", "Transformar o movimento em um agachamento profundo."],
  },
  hipExtension: {
    description: "Extensão de quadril com foco nos glúteos.",
    finish: "Suba até alinhar quadril e tronco em uma amplitude confortável. Baixe sem soltar o peso.",
    mistakes: ["Arquear a lombar para subir mais.", "Perder a firmeza dos pés durante a subida."],
  },
  calfRaise: {
    description: "Elevação de calcanhares para trabalhar as panturrilhas.",
    finish: "Suba empurrando o apoio com a parte da frente dos pés. Retorne sem quicar.",
    mistakes: ["Usar impulso em vez de mover os tornozelos.", "Transferir o peso para a borda externa dos pés."],
  },
  overheadPress: {
    description: "Pressão vertical para trabalhar ombros e tríceps.",
    finish: "Empurre para cima dentro de uma amplitude confortável e retorne à altura dos ombros.",
    mistakes: ["Arquear a lombar durante a subida.", "Deixar a carga descer sem controle."],
  },
  lateral: {
    description: "Elevação lateral para trabalhar a parte lateral dos ombros.",
    finish: "Faça uma pausa curta e baixe os braços devagar.",
    mistakes: ["Elevar os ombros em direção às orelhas.", "Balançar o tronco para levantar os braços."],
  },
  curl: {
    description: "Flexão de cotovelos para trabalhar o bíceps e os antebraços.",
    finish: "Dobre os cotovelos e baixe com controle até a posição inicial.",
    mistakes: ["Balançar o tronco.", "Dobrar os punhos ou levar os cotovelos muito à frente."],
  },
  selfCurl: {
    description: "Flexão de cotovelo com resistência oferecida pela outra mão.",
    finish: "Mova o braço treinado devagar contra a resistência e repita do outro lado.",
    mistakes: ["Forçar demais com a mão que oferece resistência.", "Girar os ombros para completar a repetição."],
  },
  elbowExtension: {
    description: "Extensão de cotovelo para trabalhar o tríceps.",
    finish: "Conduza a alça para baixo e deixe os antebraços subirem devagar.",
    mistakes: ["Movimentar os ombros em vez dos cotovelos.", "Inclinar o corpo sobre a alça para fazer força."],
  },
  brace: {
    description: "Sustentação isométrica para praticar controle do tronco.",
    finish: "Respire normalmente durante a sustentação. Descanse se perder o alinhamento.",
    mistakes: ["Deixar o quadril ceder.", "Segurar a respiração durante a contração."],
  },
  coreCoordination: {
    description: "Controle do tronco durante movimentos alternados das pernas.",
    finish: "Retorne cada lado à posição inicial antes de alternar.",
    mistakes: ["Aumentar a amplitude e perder o controle da lombar.", "Mover as pernas com pressa."],
  },
  aerobic: {
    description: "Movimento contínuo para condicionamento ou recuperação ativa, conforme o ritmo.",
    finish: "Mantenha o ritmo confortável e desacelere antes de encerrar.",
    mistakes: ["Acelerar logo no começo.", "Seguir em um ritmo que impeça uma conversa confortável."],
  },
};

const setupByFamily = {
  press: "Posicione as mãos na linha do peito e mantenha os punhos alinhados.",
  row: "Segure os apoios e firme o tronco antes de iniciar a tração.",
  proneRow: "Deite de bruços com pescoço e tronco alinhados.",
  wallRow: "Posicione os cotovelos ao lado do corpo e prepare uma base estável.",
  pulldown: "Sente-se com os pés firmes e ajuste o apoio das coxas.",
  squat: "Posicione os pés firmemente, com os joelhos acompanhando a direção dos pés.",
  kneeExtension: "Sente-se com o quadril apoiado e comece com os joelhos flexionados.",
  hamstringCurl: "Ajuste a máquina para que os joelhos fiquem alinhados com o eixo.",
  hinge: "Fique em pé com os pés firmes e os joelhos levemente flexionados.",
  hipExtension: "Apoie os pés e posicione o tronco de acordo com o exercício.",
  calfRaise: "Apoie a parte dianteira dos pés e mantenha os tornozelos firmes.",
  overheadPress: "Comece com as mãos na altura dos ombros e os punhos neutros.",
  lateral: "Comece com os braços ao lado do corpo e pequenos graus de flexão nos cotovelos.",
  curl: "Comece com os braços estendidos ao lado do corpo e os punhos firmes.",
  selfCurl: "Apoie a mão livre sobre o punho do braço que fará a flexão.",
  elbowExtension: "Fique de frente para a polia alta com os cotovelos junto ao corpo.",
  brace: "Alinhe peito e quadril e firme os apoios antes de sustentar a posição.",
  coreCoordination: "Deite-se de costas com as pernas apoiadas e o tronco firme.",
  aerobic: "Comece em ritmo leve para encontrar uma cadência estável.",
};

const setupByExercise = {
  "supino-com-halteres-no-chao": "Deite-se de costas, plante os pés no chão e posicione os halteres acima do peito.",
  "supino-neutro-com-halteres-no-chao": "Deite-se com os pés apoiados e posicione os halteres acima do peito com as palmas voltadas para dentro.",
  "flexao-na-parede": "Fique de frente para a parede e apoie nela as mãos na altura do peito.",
  "flexao-na-parede-com-pes-mais-afastados": "Fique de frente para a parede com as mãos na altura do peito e firme os pés no chão.",
  "remada-isometrica-com-autorresistencia": "Entrelace as mãos à frente do peito e mantenha os punhos alinhados.",
  "remada-unilateral-com-halter": "Apoie a mão livre num banco firme antes de alinhar o tronco.",
  "leg-press": "Sente-se com a lombar apoiada e firme os pés na plataforma antes de liberar a trava.",
  "agachamento-no-hack": "Encoste as costas no aparelho e firme os pés antes de liberar a trava.",
  "sentar-e-levantar-da-cadeira": "Sente-se em uma cadeira firme, sem rodinhas, com os pés totalmente apoiados.",
  "ponte-de-gluteos": "Deite-se de costas com os joelhos flexionados e os pés no chão.",
  "ponte-de-gluteos-com-pausa": "Deite-se de costas com os joelhos flexionados e os pés no chão.",
  "elevacao-de-quadril-no-banco-sem-peso": "Apoie as escápulas em um banco fixo e mantenha ambos os pés no chão.",
  "caminhada-na-esteira": "Confira as funções de parada e inicie a esteira em velocidade baixa.",
  "bicicleta-ergometrica": "Ajuste o assento para manter uma leve flexão de joelho com o pedal na parte baixa.",
  "eliptico": "Segure nos apoios e firme os pés nas plataformas antes de iniciar.",
};

const intermediateFamilies = new Set(["hinge", "overheadPress"]);
const intermediateExercises = new Set(["agachamento-no-hack", "remada-curvada-com-halteres", "remada-neutra-com-halteres", "remada-unilateral-com-halter", "remada-unilateral-com-halter-em-base-dividida", "elevacao-de-quadril-no-banco-sem-peso"]);
const demonstrations = {
  "supino-na-maquina": {
    images: [
      {"path": "/media/supino-na-maquina.webp", "alt": "Posições inicial e final do supino sentado na máquina.", "width": 560, "height": 395, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/129/view-base", "original": "https://wger.de/media/exercise-images/129/b263c968-e067-4750-916a-d8758a7df23e.webp", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "roneydya"},
    ],
  },
  "remada-baixa-no-cabo": {
    images: [
      {"path": "/media/remada-baixa-no-cabo-1.webp", "alt": "Remada baixa com os braços estendidos à frente.", "width": 560, "height": 376, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/394/view-base", "original": "https://wger.de/media/exercise-images/143/Cable-seated-rows-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/remada-baixa-no-cabo-2.webp", "alt": "Remada baixa com o pegador próximo ao tronco.", "width": 560, "height": 376, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/394/view-base", "original": "https://wger.de/media/exercise-images/143/Cable-seated-rows-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "remada-unilateral-com-halter": {
    images: [
      {"path": "/media/remada-unilateral-com-halter.webp", "alt": "Posições inicial e final da remada unilateral com mão e joelho no banco.", "width": 474, "height": 316, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/81/view-base", "original": "https://wger.de/media/exercise-images/81/a751a438-ae2d-4751-8d61-cef0e9292174.png", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Franpol"},
    ],
  },
  "puxada-neutra-na-polia": {
    images: [
      {"path": "/media/puxada-neutra-na-polia.webp", "alt": "Puxada com pegador neutro. Primeiro, braços elevados. Depois, cotovelos junto ao tronco.", "width": 375, "height": 250, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/1136/view-base", "original": "https://wger.de/media/exercise-images/1136/5778a8e9-c606-4843-89c8-9d9469eeb6e4.PNG", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Franpol"},
    ],
  },
  "cadeira-extensora": {
    images: [
      {"path": "/media/cadeira-extensora.webp", "alt": "Posições inicial e final da extensão dos joelhos em cadeira extensora.", "width": 474, "height": 259, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/369/view-base", "original": "https://wger.de/media/exercise-images/369/78c915d1-e46d-4d30-8124-65d68664c3ef.png", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Franpol"},
    ],
  },
  "mesa-flexora": {
    images: [
      {"path": "/media/mesa-flexora-1.webp", "alt": "Início da mesa flexora com pernas estendidas.", "width": 560, "height": 319, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/365/view-base", "original": "https://wger.de/media/exercise-images/154/lying-leg-curl-machine-large-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/mesa-flexora-2.webp", "alt": "Final da mesa flexora com joelhos flexionados.", "width": 560, "height": 319, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/365/view-base", "original": "https://wger.de/media/exercise-images/154/lying-leg-curl-machine-large-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "cadeira-flexora": {
    images: [
      {"path": "/media/cadeira-flexora-1.webp", "alt": "Início da cadeira flexora.", "width": 280, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/366/view-base", "original": "https://wger.de/media/exercise-images/117/seated-leg-curl-large-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/cadeira-flexora-2.webp", "alt": "Cadeira flexora com o apoio puxado para baixo pelas pernas.", "width": 280, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/366/view-base", "original": "https://wger.de/media/exercise-images/117/seated-leg-curl-large-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "levantamento-romeno-com-halteres": {
    images: [
      {"path": "/media/levantamento-romeno-com-halteres.webp", "alt": "Demonstração de duas posições do levantamento romeno com halteres.", "width": 560, "height": 294, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/1652/view-base", "original": "https://wger.de/media/exercise-images/1652/0306c8c0-70cc-45d4-92de-6fa72ceaa834.webp", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "AlucardEvil40"},
    ],
  },
  "desenvolvimento-de-ombros-na-maquina": {
    images: [
      {"path": "/media/desenvolvimento-de-ombros-na-maquina-1.webp", "alt": "Desenvolvimento sentado com mãos na altura dos ombros.", "width": 287, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/543/view-base", "original": "https://wger.de/media/exercise-images/53/Shoulder-press-machine-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "wger.de"},
      {"path": "/media/desenvolvimento-de-ombros-na-maquina-2.webp", "alt": "Desenvolvimento sentado com braços elevados.", "width": 287, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/543/view-base", "original": "https://wger.de/media/exercise-images/53/Shoulder-press-machine-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "wger.de"},
    ],
  },
  "elevacao-lateral-com-halteres": {
    images: [
      {"path": "/media/elevacao-lateral-com-halteres-1.webp", "alt": "Elevação lateral no início, com halteres ao lado do corpo.", "width": 378, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/348/view-base", "original": "https://wger.de/media/exercise-images/148/lateral-dumbbell-raises-large-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/elevacao-lateral-com-halteres-2.webp", "alt": "Elevação lateral com os braços à altura dos ombros.", "width": 378, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/348/view-base", "original": "https://wger.de/media/exercise-images/148/lateral-dumbbell-raises-large-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "rosca-direta-com-halteres": {
    images: [
      {"path": "/media/rosca-direta-com-halteres-1.webp", "alt": "Rosca com os halteres ao lado do corpo.", "width": 190, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/92/view-base", "original": "https://wger.de/media/exercise-images/81/Biceps-curl-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/rosca-direta-com-halteres-2.webp", "alt": "Rosca com os cotovelos flexionados e halteres elevados.", "width": 190, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/92/view-base", "original": "https://wger.de/media/exercise-images/81/Biceps-curl-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "rosca-martelo-com-halteres": {
    images: [
      {"path": "/media/rosca-martelo-com-halteres-1.webp", "alt": "Rosca martelo com palmas voltadas para dentro.", "width": 189, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/272/view-base", "original": "https://wger.de/media/exercise-images/86/Bicep-hammer-curl-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/rosca-martelo-com-halteres-2.webp", "alt": "Rosca martelo com cotovelos flexionados.", "width": 189, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/272/view-base", "original": "https://wger.de/media/exercise-images/86/Bicep-hammer-curl-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "rosca-de-biceps-no-cabo": {
    images: [
      {"path": "/media/rosca-de-biceps-no-cabo-1.webp", "alt": "Rosca no cabo com barra e braços baixos.", "width": 167, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/95/view-base", "original": "https://wger.de/media/exercise-images/129/Standing-biceps-curl-1.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
      {"path": "/media/rosca-de-biceps-no-cabo-2.webp", "alt": "Rosca no cabo com cotovelos dobrados.", "width": 167, "height": 420, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/95/view-base", "original": "https://wger.de/media/exercise-images/129/Standing-biceps-curl-2.png", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "author": "Everkinetic"},
    ],
  },
  "prancha-no-chao": {
    images: [
      {"path": "/media/prancha-no-chao.webp", "alt": "Prancha frontal no chão com apoio nos antebraços e pés.", "width": 560, "height": 204, "changes": "Redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/458/view-base", "original": "https://wger.de/media/exercise-images/458/b7bd9c28-9f1d-4647-bd17-ab6a3adf5770.png", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "utkb"},
    ],
  },
  "flexao-na-parede": {
    images: [
      {"path": "/media/flexao-na-parede-1.webp", "alt": "Início da flexão na parede com braços estendidos.", "width": 290, "height": 250, "changes": "Quadro extraído, redimensionado e convertido para WebP.", "source": "https://commons.wikimedia.org/wiki/File:Wallpushup-CDC_strength_training_for_older_adults.gif", "original": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Wallpushup-CDC_strength_training_for_older_adults.gif", "license": "Domínio público (EUA)", "licenseUrl": "https://www.cdc.gov/other/agencymaterials.html", "author": "CDC — Centers for Disease Control and Prevention", "notice": "Fonte: CDC. O uso desta demonstração não implica endosso do CDC, do HHS ou do Governo dos Estados Unidos. O material está disponível gratuitamente no CDC."},
      {"path": "/media/flexao-na-parede-2.webp", "alt": "Flexão na parede com o peito próximo ao apoio e cotovelos dobrados.", "width": 290, "height": 250, "changes": "Quadro extraído, redimensionado e convertido para WebP.", "source": "https://commons.wikimedia.org/wiki/File:Wallpushup-CDC_strength_training_for_older_adults.gif", "original": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Wallpushup-CDC_strength_training_for_older_adults.gif", "license": "Domínio público (EUA)", "licenseUrl": "https://www.cdc.gov/other/agencymaterials.html", "author": "CDC — Centers for Disease Control and Prevention", "notice": "Fonte: CDC. O uso desta demonstração não implica endosso do CDC, do HHS ou do Governo dos Estados Unidos. O material está disponível gratuitamente no CDC."},
    ],
  },
  "sentar-e-levantar-da-cadeira": {
    images: [
      {"path": "/media/sentar-e-levantar-da-cadeira-1.webp", "alt": "Cartilha mostra a posição sentada, com os pés no chão.", "width": 220, "height": 275, "changes": "Quadro extraído, redimensionado e convertido para WebP.", "source": "https://commons.wikimedia.org/wiki/File:Squat-CDC_strength_training_for_older_adults.gif", "original": "https://upload.wikimedia.org/wikipedia/commons/a/a9/Squat-CDC_strength_training_for_older_adults.gif", "license": "Domínio público (EUA)", "licenseUrl": "https://www.cdc.gov/other/agencymaterials.html", "author": "CDC — Centers for Disease Control and Prevention", "notice": "Fonte: CDC. O uso desta demonstração não implica endosso do CDC, do HHS ou do Governo dos Estados Unidos. O material está disponível gratuitamente no CDC."},
      {"path": "/media/sentar-e-levantar-da-cadeira-2.webp", "alt": "Cartilha mostra a posição em pé após subir da cadeira.", "width": 220, "height": 275, "changes": "Quadro extraído, redimensionado e convertido para WebP.", "source": "https://commons.wikimedia.org/wiki/File:Squat-CDC_strength_training_for_older_adults.gif", "original": "https://upload.wikimedia.org/wikipedia/commons/a/a9/Squat-CDC_strength_training_for_older_adults.gif", "license": "Domínio público (EUA)", "licenseUrl": "https://www.cdc.gov/other/agencymaterials.html", "author": "CDC — Centers for Disease Control and Prevention", "notice": "Fonte: CDC. O uso desta demonstração não implica endosso do CDC, do HHS ou do Governo dos Estados Unidos. O material está disponível gratuitamente no CDC."},
    ],
  },
  "ponte-de-gluteos": {
    images: [
      {"path": "/media/ponte-de-gluteos.webp", "alt": "Demonstração da ponte com os joelhos dobrados, apoiando os ombros e os pés.", "width": 560, "height": 356, "changes": "Renderizado do arquivo SVG, redimensionado e convertido para WebP.", "source": "https://commons.wikimedia.org/wiki/File:Bridge_exercise.svg", "original": "https://upload.wikimedia.org/wikipedia/commons/b/ba/Bridge_exercise.svg", "author": "Pk0001", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"},
    ],
  },
  "leg-press": {
    images: [
      {"path": "/media/leg-press-1.webp", "alt": "Leg press com joelhos flexionados e costas apoiadas.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/371/view-base", "original": "https://wger.de/media/exercise-video/371/bbc36231-27d3-4038-97eb-29c8c28b4c42.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
      {"path": "/media/leg-press-2.webp", "alt": "Leg press com as pernas estendidas.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/371/view-base", "original": "https://wger.de/media/exercise-video/371/bbc36231-27d3-4038-97eb-29c8c28b4c42.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
    ],
    video: {"path": "/media/leg-press.mp4", "alt": "Demonstração em vídeo do leg press em trenó.", "width": 432, "height": 244, "changes": "Trecho recortado, redimensionado e comprimido. Sem áudio.", "source": "https://wger.de/exercise/371/view-base", "original": "https://wger.de/media/exercise-video/371/bbc36231-27d3-4038-97eb-29c8c28b4c42.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
  },
  "remada-curvada-com-halteres": {
    images: [
      {"path": "/media/remada-curvada-com-halteres-1.webp", "alt": "Remada curvada com halteres suspensos, antes da puxada.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/2669/view-base", "original": "https://wger.de/media/exercise-video/2669/812acc12-bc73-4fed-b00f-732c43dcf369.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
      {"path": "/media/remada-curvada-com-halteres-2.webp", "alt": "Remada curvada com cotovelos atrás do tronco.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/2669/view-base", "original": "https://wger.de/media/exercise-video/2669/812acc12-bc73-4fed-b00f-732c43dcf369.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
    ],
    video: {"path": "/media/remada-curvada-com-halteres.mp4", "alt": "Demonstração em vídeo da remada curvada bilateral com halteres.", "width": 432, "height": 244, "changes": "Trecho recortado, redimensionado e comprimido. Sem áudio.", "source": "https://wger.de/exercise/2669/view-base", "original": "https://wger.de/media/exercise-video/2669/812acc12-bc73-4fed-b00f-732c43dcf369.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
  },
  "supino-inclinado-na-maquina": {
    images: [
      {"path": "/media/supino-inclinado-na-maquina-1.webp", "alt": "Início do supino inclinado na máquina, com cotovelos dobrados.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/1773/view-base", "original": "https://wger.de/media/exercise-video/1773/616c91f9-2970-4632-958f-a41a4a699bdd.MP4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
      {"path": "/media/supino-inclinado-na-maquina-2.webp", "alt": "Supino inclinado na máquina com os braços elevados.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/1773/view-base", "original": "https://wger.de/media/exercise-video/1773/616c91f9-2970-4632-958f-a41a4a699bdd.MP4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
    ],
    video: {"path": "/media/supino-inclinado-na-maquina.mp4", "alt": "Demonstração em vídeo do supino inclinado na máquina.", "width": 432, "height": 244, "changes": "Trecho recortado, redimensionado e comprimido. Sem áudio.", "source": "https://wger.de/exercise/1773/view-base", "original": "https://wger.de/media/exercise-video/1773/616c91f9-2970-4632-958f-a41a4a699bdd.MP4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
  },
  "triceps-na-polia-com-corda": {
    images: [
      {"path": "/media/triceps-na-polia-com-corda-1.webp", "alt": "Tríceps na polia com corda na posição de cotovelos dobrados.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/1900/view-base", "original": "https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
      {"path": "/media/triceps-na-polia-com-corda-2.webp", "alt": "Tríceps na polia com a corda embaixo, após estender os braços.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/1900/view-base", "original": "https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
    ],
    video: {"path": "/media/triceps-na-polia-com-corda.mp4", "alt": "Demonstração em vídeo de tríceps na polia com corda.", "width": 432, "height": 244, "changes": "Trecho recortado, redimensionado e comprimido. Sem áudio.", "source": "https://wger.de/exercise/1900/view-base", "original": "https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
  },
  "panturrilha-sentada-na-maquina": {
    images: [
      {"path": "/media/panturrilha-sentada-na-maquina-1.webp", "alt": "Demonstração de panturrilha sentado com os pés na plataforma da máquina.", "width": 560, "height": 316, "changes": "Quadro extraído do vídeo, redimensionado e convertido para WebP.", "source": "https://wger.de/exercise/590/view-base", "original": "https://wger.de/media/exercise-video/590/aced4d22-1d08-49a0-90e8-09b2c07b7f00.mp4", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "author": "Goulart"},
    ],
  },
};

function exercise(id, name, family, equipment, groups, movements, cue, format = "reps", tags = "") {
  const groupIds = groups.split(" ").filter(Boolean);
  const guide = instructionGuides[family];
  const equipmentIds = equipmentByExercise[id] ?? (equipment === "dumbbells" ? ["dumbbells"] : []);
  const intermediate = intermediateExercises.has(id) || (equipment === "dumbbells" && intermediateFamilies.has(family));
  return {
    id, name, family, equipment,
    equipmentIds,
    equipmentLabel: equipmentIds.length ? equipmentIds.map(key => equipmentLabels[key]).join(", ") : "Peso corporal · sem equipamento",
    difficulty: intermediate ? "intermediate" : "beginner",
    difficultyLabel: intermediate ? "Intermediário" : "Iniciante",
    description: guide.description,
    groups: groupIds,
    groupNames: groupIds.map(group => groupNames[group]),
    primaryGroup: groupIds[0] ?? null,
    secondaryGroups: groupIds.slice(1),
    movements: movements.split(" ").filter(Boolean),
    steps: [setupByExercise[id] ?? setupByFamily[family], cue, guide.finish],
    mistakes: guide.mistakes,
    safety: equipment === "machines"
      ? "Verifique o ajuste, as travas e os apoios antes de começar. Interrompa se sentir dor."
      : "Use uma base firme. Mantenha controle da amplitude e interrompa se sentir dor.",
    defaultSets: format === "cardio" ? 1 : 2,
    defaultReps: { cardio: "10 min", hold: "20 s", side: "8–12 por lado", reps: "8–12 repetições" }[format],
    defaultRestSeconds: format === "cardio" ? 0 : 75,
    media: demonstrations[id] ?? { images: [] },
    cue, format, tags,
  };
}

const entries = [
  exercise("supino-na-maquina", "Supino na máquina", "press", "machines", "chest shoulders arms", "push", "Ajuste o assento para as alças ficarem na altura do peito."),
  exercise("supino-inclinado-na-maquina", "Supino inclinado na máquina", "press", "machines", "chest shoulders arms", "push", "Apoie as costas e controle a volta das alças."),
  exercise("supino-com-halteres-no-chao", "Supino com halteres no chão", "press", "dumbbells", "chest shoulders arms", "push floor", "Toque os braços de leve no chão e empurre sem bater os halteres."),
  exercise("supino-neutro-com-halteres-no-chao", "Supino neutro com halteres no chão", "press", "dumbbells", "chest shoulders arms", "push floor", "Mantenha as palmas voltadas uma para a outra e os punhos alinhados."),
  exercise("flexao-na-parede", "Flexão na parede", "press", "home", "chest shoulders arms", "push", "Mantenha o corpo alinhado e leve o peito em direção à parede.", "reps", "flexao flexoes"),
  exercise("flexao-na-parede-com-pes-mais-afastados", "Flexão na parede com pés mais afastados", "press", "home", "chest shoulders arms", "push", "Afaste os pés um pouco mais da parede, sem perder equilíbrio ou alinhamento.", "reps", "flexao flexoes"),
  exercise("remada-na-maquina-com-apoio-de-peito", "Remada na máquina com apoio de peito", "row", "machines", "back arms", "pull", "Apoie o peito e conduza os cotovelos para trás sem encolher os ombros."),
  exercise("remada-baixa-no-cabo", "Remada baixa no cabo", "row", "machines", "back arms", "pull", "Puxe as alças sem embalar o tronco e volte devagar."),
  exercise("remada-curvada-com-halteres", "Remada curvada com halteres", "row", "dumbbells", "back arms", "pull hinge", "Incline o tronco mantendo a coluna neutra e puxe os cotovelos para trás."),
  exercise("remada-neutra-com-halteres", "Remada neutra com halteres", "row", "dumbbells", "back arms", "pull hinge", "Com as palmas voltadas para dentro, conduza os halteres em direção aos quadris."),
  exercise("remada-unilateral-com-halter", "Remada unilateral com halter", "row", "dumbbells", "back arms", "pull hinge", "Apoie a mão livre em uma superfície firme e puxe o cotovelo sem girar o tronco.", "side", "serrote"),
  exercise("remada-unilateral-com-halter-em-base-dividida", "Remada unilateral com halter em base dividida", "row", "dumbbells", "back arms", "pull hinge", "Adote uma base estável e guie o cotovelo em direção ao quadril, mantendo o tronco firme.", "side"),
  exercise("remada-no-chao-sem-carga", "Remada no chão sem carga", "proneRow", "home", "back shoulders", "pull floor", "De bruços, mantenha a testa próxima ao chão e aproxime os cotovelos das costelas."),
  exercise("elevacao-em-w-deitado", "Elevação em W deitado", "proneRow", "home", "back shoulders", "pull floor", "De bruços, forme um W com os braços e eleve as mãos pouco acima do chão."),
  exercise("remada-isometrica-na-parede", "Remada isométrica na parede", "wallRow", "home", "back shoulders", "pull", "Com as costas na parede, pressione os cotovelos para trás e mantenha os ombros relaxados.", "hold"),
  exercise("remada-isometrica-com-autorresistencia", "Remada isométrica com autorresistência", "wallRow", "home", "back shoulders", "pull", "Entrelace as mãos à frente do peito e tente afastá-las com tensão leve.", "hold"),
  exercise("puxada-frontal-na-polia", "Puxada frontal na polia", "pulldown", "machines", "back arms", "pull overhead", "Leve a barra em direção à parte superior do peito sem inclinar muito o tronco."),
  exercise("puxada-neutra-na-polia", "Puxada neutra na polia", "pulldown", "machines", "back arms", "pull overhead", "Puxe os cotovelos ao lado do tronco e devolva a alça devagar."),
  exercise("leg-press", "Leg press", "squat", "machines", "quads glutes", "knee", "Apoie a lombar e flexione os joelhos apenas até onde o quadril fique firme.", "reps", "agachamento"),
  exercise("agachamento-no-hack", "Agachamento no hack", "squat", "machines", "quads glutes", "knee", "Apoie as costas e mantenha os joelhos alinhados com os pés."),
  exercise("agachamento-goblet-com-halter", "Agachamento goblet com halter", "squat", "dumbbells", "quads glutes", "knee", "Segure o halter junto ao peito com os pés firmes no chão."),
  exercise("agachamento-com-halteres-ao-lado-do-corpo", "Agachamento com halteres ao lado do corpo", "squat", "dumbbells", "quads glutes", "knee", "Desça com os pés firmes e os pesos ao lado do corpo."),
  exercise("sentar-e-levantar-da-cadeira", "Sentar e levantar da cadeira", "squat", "home", "quads glutes", "knee", "Use uma cadeira firme, sem rodinhas, e levante apoiando bem os pés.", "reps", "agachamento"),
  exercise("agachamento-com-toque-na-cadeira", "Agachamento com toque na cadeira", "squat", "home", "quads glutes", "knee", "Toque de leve uma cadeira estável antes de voltar a ficar em pé."),
  exercise("agachamento-livre-sem-carga", "Agachamento livre sem carga", "squat", "home", "quads glutes", "knee", "Desça até uma amplitude que consiga controlar com os calcanhares apoiados."),
  exercise("cadeira-extensora", "Cadeira extensora", "kneeExtension", "machines", "quads", "knee", "Alinhe o eixo da máquina aos joelhos e suba sem dar impulso."),
  exercise("extensao-de-joelhos-sentado-sem-peso", "Extensão de joelhos sentado sem peso", "kneeExtension", "home", "quads", "knee", "Sente-se de forma estável e estenda os joelhos devagar antes de baixar."),
  exercise("mesa-flexora", "Mesa flexora", "hamstringCurl", "machines", "posterior", "knee", "Apoie o quadril, flexione os joelhos e controle a volta."),
  exercise("cadeira-flexora", "Cadeira flexora", "hamstringCurl", "machines", "posterior", "knee", "Ajuste os apoios e mantenha a coxa apoiada ao flexionar os joelhos."),
  exercise("levantamento-romeno-com-halteres", "Levantamento romeno com halteres", "hinge", "dumbbells", "posterior glutes", "hinge", "Leve o quadril para trás sem arredondar a coluna, com os pesos perto das pernas.", "reps", "stiff terra levantamento"),
  exercise("dobradica-de-quadril-com-halteres", "Dobradiça de quadril com halteres", "hinge", "dumbbells", "posterior glutes", "hinge", "Flexione levemente os joelhos e volte a subir pelo movimento do quadril.", "reps", "stiff terra levantamento"),
  exercise("dobradica-de-quadril-sem-carga", "Dobradiça de quadril sem carga", "hinge", "home", "posterior glutes", "hinge", "Incline o tronco a partir do quadril, com o joelho solto e a coluna neutra.", "reps", "stiff terra levantamento"),
  exercise("dobradica-de-quadril-com-toque-na-parede", "Dobradiça de quadril com toque na parede", "hinge", "home", "posterior glutes", "hinge", "De costas para a parede, leve o quadril para trás até tocá-la de leve.", "reps", "stiff terra levantamento"),
  exercise("ponte-de-gluteos", "Ponte de glúteos", "hipExtension", "home", "glutes posterior", "floor knee", "Com os pés no chão, eleve o quadril sem arquear a região lombar."),
  exercise("ponte-de-gluteos-com-pausa", "Ponte de glúteos com pausa", "hipExtension", "home", "glutes posterior", "floor knee", "Eleve o quadril, faça uma pausa breve e volte devagar."),
  exercise("elevacao-de-quadril-na-maquina", "Elevação de quadril na máquina", "hipExtension", "machines", "glutes posterior", "knee", "Empurre com os pés e termine o movimento sem arquear a lombar."),
  exercise("elevacao-de-quadril-no-banco-sem-peso", "Elevação de quadril no banco sem peso", "hipExtension", "gym", "glutes posterior", "knee", "Use um banco fixo e mantenha o queixo levemente recolhido."),
  exercise("panturrilha-em-pe-na-maquina", "Panturrilha em pé na máquina", "calfRaise", "machines", "calves", "", "Suba na ponta dos pés e desça com controle, sem quicar."),
  exercise("panturrilha-sentada-na-maquina", "Panturrilha sentada na máquina", "calfRaise", "machines", "calves", "", "Mantenha a parte dianteira dos pés apoiada e movimente só os tornozelos."),
  exercise("elevacao-de-calcanhares-com-halteres", "Elevação de calcanhares com halteres", "calfRaise", "dumbbells", "calves", "", "Segure os halteres junto ao corpo sem perder o equilíbrio."),
  exercise("elevacao-de-calcanhares-com-apoio-na-parede", "Elevação de calcanhares com apoio na parede", "calfRaise", "home", "calves", "", "Use a parede para equilíbrio, suba com os dois pés e desça devagar.", "reps", "panturrilha"),
  exercise("elevacao-de-calcanhares-sentado", "Elevação de calcanhares sentado", "calfRaise", "home", "calves", "", "Sente-se com os pés apoiados e eleve os calcanhares sem pressa.", "reps", "panturrilha"),
  exercise("desenvolvimento-de-ombros-na-maquina", "Desenvolvimento de ombros na máquina", "overheadPress", "machines", "shoulders arms", "push overhead", "Apoie as costas e pare antes de estender completamente os cotovelos."),
  exercise("desenvolvimento-com-halteres-em-pe", "Desenvolvimento com halteres em pé", "overheadPress", "dumbbells", "shoulders arms", "push overhead", "Empurre os halteres com as costelas baixas e os joelhos soltos."),
  exercise("desenvolvimento-neutro-com-halteres", "Desenvolvimento neutro com halteres", "overheadPress", "dumbbells", "shoulders arms", "push overhead", "Com as palmas para dentro, suba sem inclinar o tronco para trás."),
  exercise("elevacao-lateral-com-halteres", "Elevação lateral com halteres", "lateral", "dumbbells", "shoulders", "", "Eleve os braços até a altura dos ombros sem embalar o tronco."),
  exercise("elevacao-lateral-na-maquina", "Elevação lateral na máquina", "lateral", "machines", "shoulders", "", "Ajuste o apoio e mantenha os ombros longe das orelhas."),
  exercise("elevacao-lateral-no-plano-da-escapula", "Elevação lateral no plano da escápula", "lateral", "home", "shoulders", "", "Com os braços levemente à frente do corpo, suba até a altura dos ombros."),
  exercise("elevacao-lateral-sem-peso-com-pausa", "Elevação lateral sem peso com pausa", "lateral", "home", "shoulders", "", "Faça uma pausa breve na altura dos ombros antes de baixar."),
  exercise("rosca-direta-com-halteres", "Rosca direta com halteres", "curl", "dumbbells", "arms", "pull", "Durante a subida, vire as palmas para cima mantendo os cotovelos junto ao tronco.", "reps", "biceps"),
  exercise("rosca-martelo-com-halteres", "Rosca martelo com halteres", "curl", "dumbbells", "arms", "pull", "Mantenha as palmas voltadas para dentro e baixe os pesos devagar.", "reps", "biceps"),
  exercise("rosca-de-biceps-na-maquina", "Rosca de bíceps na máquina", "curl", "machines", "arms", "pull", "Apoie os braços e mantenha os punhos alinhados com os antebraços.", "reps", "biceps"),
  exercise("rosca-de-biceps-no-cabo", "Rosca de bíceps no cabo", "curl", "machines", "arms", "pull", "Evite mover os ombros e controle toda a volta.", "reps", "biceps"),
  exercise("rosca-com-autorresistencia", "Rosca com autorresistência", "selfCurl", "home", "arms", "pull", "Use a outra mão para oferecer resistência leve à subida.", "side", "biceps"),
  exercise("rosca-martelo-com-autorresistencia", "Rosca martelo com autorresistência", "selfCurl", "home", "arms", "pull", "Mantenha o polegar voltado para cima e o cotovelo ao lado do corpo.", "side", "biceps"),
  exercise("triceps-na-polia-com-corda", "Tríceps na polia com corda", "elbowExtension", "machines", "arms", "push", "Estenda os cotovelos com os braços junto ao corpo."),
  exercise("triceps-na-polia-com-barra", "Tríceps na polia com barra", "elbowExtension", "machines", "arms", "push", "Mantenha os cotovelos apontados para baixo e controle a subida da barra."),
  exercise("prancha-no-chao", "Prancha no chão", "brace", "home", "core", "floor push", "Apoie os antebraços e mantenha quadril e ombros alinhados.", "hold", "abdominal"),
  exercise("prancha-com-joelhos-apoiados", "Prancha com joelhos apoiados", "brace", "home", "core", "floor knee push", "Apoie os antebraços e joelhos, com o tronco alinhado.", "hold", "abdominal"),
  exercise("prancha-na-parede", "Prancha na parede", "brace", "home", "core", "push", "Apoie as mãos na parede, afaste os pés um pouco e mantenha o corpo alinhado.", "hold", "abdominal"),
  exercise("prancha-de-antebracos-na-parede", "Prancha de antebraços na parede", "brace", "home", "core", "push", "Apoie os antebraços e mantenha as costelas alinhadas sobre o quadril.", "hold", "abdominal"),
  exercise("abdominal-alternado-deitado", "Abdominal alternado deitado", "coreCoordination", "home", "core", "floor", "Mova um lado de cada vez sem tirar a lombar do apoio.", "side"),
  exercise("extensao-alternada-de-perna-deitado", "Extensão alternada de perna deitado", "coreCoordination", "home", "core", "floor", "Deslize um calcanhar por vez mantendo o tronco estável.", "side", "abdominal"),
  exercise("caminhada-confortavel", "Caminhada confortável", "aerobic", "home", "", "", "Mantenha um ritmo em que consiga conversar com frases completas.", "cardio"),
  exercise("caminhada-em-percurso-plano", "Caminhada em percurso plano", "aerobic", "home", "", "", "Escolha um percurso plano e mantenha passos confortáveis.", "cardio"),
  exercise("marcha-leve-no-lugar", "Marcha leve no lugar", "aerobic", "home", "", "knee", "Mantenha os pés próximos do chão e alterne os passos sem saltar.", "cardio"),
  exercise("caminhada-na-esteira", "Caminhada na esteira", "aerobic", "machines", "", "", "Comece devagar e use inclinação baixa ou nula.", "cardio"),
  exercise("bicicleta-ergometrica", "Bicicleta ergométrica", "aerobic", "machines", "", "knee", "Pedale com resistência leve a moderada e sem forçar o ritmo.", "cardio", "bike pedal"),
  exercise("eliptico", "Elíptico", "aerobic", "machines", "", "knee", "Use uma resistência confortável e mantenha o tronco ereto.", "cardio"),
];



export const exerciseCatalog = entries.map(item => ({
  ...item,
  alternativeIds: entries.filter(option => option !== item && option.family === item.family && option.format === item.format)
    .map(option => option.id),
}));

const normalizedName = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const byId = new Map(exerciseCatalog.map(item => [item.id, item]));
const byName = new Map(exerciseCatalog.map(item => [normalizedName(item.name), item]));

export function exerciseById(id) {
  return byId.get(id);
}

export function exerciseByName(name) {
  return typeof name === "string" ? byName.get(normalizedName(name)) : undefined;
}
