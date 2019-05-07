import God from "../../shared/models/God";

const Apollo = new God("APOLLO", "Your Worker may move into an opponent Worker’s space by forcing their Worker to the space yours just vacated.", "Path to Portrait", "Path to skills image");
const Artemis = new God("ARTEMIS", "Your Worker may move one additional time, but not back to its initial space.", "Path to Portrait", "Path to skills image");
const Athena = new God("ATHENA", "If one of your Workers moved up on your last turn, opponent Workers cannot move up this turn.", "Path to Portrait", "Path to skills image");
const Atlas = new God("ATLAS", "Your Worker may build a dome at any level.", "Path to Portrait", "Path to skills image");
const Demeter = new God("DEMETER", "Your Worker may build one additional time, but not on the same space.", "Path to Portrait", "Path to skills image");
const Hephaestus = new God("HEPHAESTUS", "Your Worker may build one additional block (not dome) on top of your first block.", "Path to Portrait", "Path to skills image");
const Hermes = new God("HERMES", "If your Workers do not move up or down, they may each move any number of times (even zero), and then either builds.", "Path to Portrait", "Path to skills image");
const Minotaur = new God("MINOTAUR", "Your Worker may move into an opponent Worker’s space, if their Worker can be forced one space straight backwards to an unoccupied space at any level.", "Path to Portrait", "Path to skills image");
const Pan = new God("PAN", "You also win if your Worker moves down two or more levels.", "Path to Portrait", "Path to skills image");
const Prometheus = new God("PROMETHEUS", " If your Worker does not move up, it may build both before and after moving.", "Path to Portrait", "Path to skills image");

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