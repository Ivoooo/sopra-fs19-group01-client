import God from "../../shared/models/God";
import ApolloImg from "./GodPortraits/Apollo.png"
import ApolloSkill from "./GodSkills/ApolloSkills.png"
import ArtemisImg from "./GodPortraits/Artemis.png"
import ArtemisSkill from "./GodSkills/ArtemisSkills.png"
import AthenaImg from "./GodPortraits/Athena.png"
import AthenaSkill from "./GodSkills/AthenaSkills.png"
import AtlasImg from "./GodPortraits/Atlas.png"
import AtlasSkill from "./GodSkills/AtlasSkills.png"
import DemeterImg from "./GodPortraits/Demeter.png"
import DemeterSkill from "./GodSkills/DemeterSkills.png"
import HephaestusImg from "./GodPortraits/Hephaestos.png"
import HephaestusSkill from "./GodSkills/HephaestusSkills.png"
import HermesImg from "./GodPortraits/Hermes.png"
import HermesSkill from "./GodSkills/HermesSkills.png"
import MinotaurImg from "./GodPortraits/Minotaur.png"
import MinotaurSkill from "./GodSkills/MinotaurSkills.png"
import PanImg from "./GodPortraits/Pan.png"
import PanSkill from "./GodSkills/PanSkills.png"
import PrometheusImg from "./GodPortraits/Prometheus.png"
import PrometheusSkill from "./GodSkills/PrometheusSkills.png"


const Apollo = new God("APOLLO", "Your Worker may move into an opponent Worker’s space by forcing their Worker to the space yours just vacated.", ApolloImg, ApolloSkill);
const Artemis = new God("ARTEMIS", "Your Worker may move one additional time, but not back to its initial space.", ArtemisImg, ArtemisSkill);
const Athena = new God("ATHENA", "If one of your Workers moved up on your last turn, opponent Workers cannot move up this turn.", AthenaImg, AthenaSkill);
const Atlas = new God("ATLAS", "Your Worker may build a dome at any level.", AtlasImg, AtlasSkill);
const Demeter = new God("DEMETER", "Your Worker may build one additional time, but not on the same space.", DemeterImg, DemeterSkill);
const Hephaestus = new God("HEPHAESTUS", "Your Worker may build one additional block (not dome) on top of your first block.", HephaestusImg, HephaestusSkill);
const Hermes = new God("HERMES", "If your Workers do not move up or down, they may each move any number of times (even zero), and then either builds.", HermesImg, HermesSkill);
const Minotaur = new God("MINOTAUR", "Your Worker may move into an opponent Worker’s space, if their Worker can be forced one space straight backwards to an unoccupied space at any level.", MinotaurImg, MinotaurSkill);
const Pan = new God("PAN", "You also win if your Worker moves down two or more levels.", PanImg, PanSkill);
const Prometheus = new God("PROMETHEUS", " If your Worker does not move up, it may build both before and after moving.", PrometheusImg, PrometheusSkill);

const GodList = [
    Apollo,
    Artemis,
    Athena,
    Atlas,
    Demeter,
    Hephaestus,
    Hermes,
    Minotaur,
    Pan,
    Prometheus
];

export default GodList;