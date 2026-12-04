/* Biome definitions. Species types: P plant, H herbivore, C carnivore, D decomposer, U human */
window.TW=window.TW||{};
(function(){
const S=(id,name,type,shape,color,n0,r,eats,info)=>({id,name,type,shape,color,n0,r,eats:eats||[],info:info||''});
TW.BIOMES={
rainforest:{name:'Tropical rainforest',lat:-3,lon:-60,topt:27,tw:8,amp:2,sky:['#7fd1b9','#d8f0c8'],ground:'#2d5a2f',env:{temp:27,rain:85,sun:55,fert:55,water:85,poll:5,human:5,habitat:90},
 sp:[S('tree','Canopy trees','P','tree','#2e7d32',300,.035,[],'Tall evergreen trees needing constant warmth and heavy rain.'),S('fern','Ferns and vines','P','shrub','#5aa845',260,.05,[],'Fast-growing understory plants.'),S('orch','Orchids','P','flower','#d94f9a',120,.04,[],'Flowering epiphytes sensitive to dryness.'),
 S('ins','Insects','H','insect','#d9c93a',400,.08,['fern','orch'],'Pollinators and leaf eaters.'),S('monk','Monkeys','H','quad','#8d5a2b',60,.02,['fern','orch'],'Fruit and leaf eaters.'),S('parrot','Parrots','H','bird','#e53935',50,.025,['orch','fern'],'Colourful seed and fruit eaters.'),
 S('snake','Tree snakes','C','snake','#9acd32',20,.015,['ins','monk','parrot'],'Ambush predators.'),S('fung','Fungi','D','fungus','#e8d9b5',150,.05,[],'Recycle dead wood into nutrients.')]},
temperate:{name:'Temperate forest',lat:48,lon:10,topt:14,tw:11,amp:11,sky:['#8cc3e6','#e6f1dc'],ground:'#4f7f3a',env:{temp:14,rain:55,sun:55,fert:60,water:60,poll:8,human:10,habitat:85},
 sp:[S('tree','Oak trees','P','tree','#3f8f3a',260,.03,[],'Deciduous trees that shed leaves in autumn.'),S('shrub','Shrubs','P','shrub','#6aa84f',220,.04,[],'Berry-bearing understory.'),S('flow','Wildflowers','P','flower','#f2c94c',160,.05,[],'Spring and summer blooms.'),
 S('ins','Butterflies and bees','H','insect','#f2a65a',350,.07,['flow'],'Pollinators.'),S('rabbit','Rabbits','H','quad','#b8a18a',110,.045,['flow','shrub'],'Fast breeders that graze low plants.'),S('deer','Deer','H','quad','#9c6b3f',45,.02,['shrub','tree'],'Browsers of shrubs and leaves.'),
 S('fox','Red foxes','C','quad','#d9622b',14,.02,['rabbit','ins'],'Hunt rabbits and insects.'),S('wolf','Wolves','C','quad','#6f7a80',8,.012,['deer','rabbit'],'Pack hunters of deer.'),S('fung','Fungi and bacteria','D','fungus','#e0cfa8',140,.05,[],'Decompose leaf litter.')]},
desert:{name:'Desert',lat:25,lon:10,topt:30,tw:13,amp:10,sky:['#f2c27b','#fbe9c0'],ground:'#d9ae6e',env:{temp:34,rain:8,sun:90,fert:25,water:12,poll:3,human:3,habitat:80},
 sp:[S('cactus','Cacti','P','cactus','#4e8a4a',120,.012,[],'Store water; thrive with little rain.'),S('shrub','Desert shrubs','P','shrub','#9aa35a',150,.015,[],'Deep-rooted sparse vegetation.'),
 S('ins','Beetles and ants','H','insect','#333',300,.06,['shrub'],'Hardy insects.'),S('rat','Kangaroo rats','H','quad','#c9a06a',70,.03,['shrub','cactus'],'Seed eaters that rarely drink.'),
 S('lizard','Lizards','C','quad','#7c9a3a',30,.02,['ins'],'Insect hunters.'),S('fox','Fennec foxes','C','quad','#e0a96d',10,.015,['rat','lizard'],'Nocturnal hunters.'),S('snake','Sand snakes','C','snake','#b08d57',12,.012,['rat'],'Ambush rat hunters.'),S('bact','Soil bacteria','D','fungus','#d8c7a0',100,.04,[],'Slow decomposers in dry soil.')]},
arctic:{name:'Arctic tundra',lat:72,lon:-40,topt:-2,tw:12,amp:14,sky:['#a9c9e0','#eef6fb'],ground:'#d7e4ea',env:{temp:-8,rain:25,sun:35,fert:30,water:55,poll:2,human:2,habitat:90},
 sp:[S('moss','Mosses','P','moss','#6e9b5a',250,.02,[],'Low carpets growing in cold, wet ground.'),S('lichen','Lichens','P','moss','#c6d28a',220,.012,[],'Slow, vital winter food for reindeer.'),S('dwarf','Tundra shrubs','P','shrub','#8a6d4f',140,.015,[],'Dwarf willow and birch.'),
 S('hare','Arctic hares','H','quad','#f1f1f1',90,.04,['dwarf','moss'],'White-coated grazers.'),S('rein','Reindeer','H','quad','#8b7b6b',45,.018,['lichen','moss'],'Migratory grazers.'),
 S('afox','Arctic foxes','C','quad','#dfe7ee',14,.02,['hare'],'Hunt hares and lemmings.'),S('wolf','Arctic wolves','C','quad','#cfd6db',7,.012,['rein','hare'],'Top predators.'),S('fung','Cold fungi','D','fungus','#d8cdb4',100,.025,[],'Slow cold-adapted decomposers.')]},
grassland:{name:'Grassland and savanna',lat:-2,lon:35,topt:25,tw:10,amp:4,sky:['#8fc7ea','#f6ecc8'],ground:'#b5a24a',env:{temp:25,rain:45,sun:75,fert:50,water:45,poll:4,human:6,habitat:85},
 sp:[S('grass','Grasses','P','grass','#a8b84a',400,.05,[],'Fast regrowth after grazing.'),S('acacia','Acacia trees','P','tree','#6b8f3a',90,.015,[],'Drought-tolerant trees.'),S('flow','Savanna flowers','P','flower','#e4572e',120,.04,[],'Bloom after rain.'),
 S('ins','Grasshoppers','H','insect','#7bc043',350,.07,['grass','flow'],'Chew grass.'),S('gaz','Gazelles','H','quad','#c58b4a',90,.025,['grass','flow'],'Fast grazers.'),S('zeb','Zebras','H','quad','#e5e5e5',50,.018,['grass'],'Herd grazers.'),
 S('lion','Lions','C','quad','#d1a054',8,.012,['gaz','zeb'],'Apex predators.'),S('hyena','Hyenas','C','quad','#8a7a5a',10,.014,['gaz','ins'],'Hunters and scavengers.'),S('term','Termites','D','insect','#caa472',200,.05,[],'Break down dead grass.')]},
freshwater:{name:'Freshwater lake and river',lat:45,lon:-85,topt:17,tw:10,amp:9,aquatic:true,sky:['#7fb6e0','#dff0f7'],ground:'#8a7b52',env:{temp:17,rain:55,sun:60,fert:55,water:90,poll:10,human:12,habitat:85},
 sp:[S('algae','Algae and pondweed','P','aqua','#58a05a',350,.06,[],'Base of the food web; needs light and nutrients.'),S('reed','Reeds and lilies','P','aqua','#7fb069',160,.03,[],'Shoreline plants giving shelter.'),
 S('zoo','Zooplankton','H','insect','#c9e4a5',500,.09,['algae'],'Tiny grazers of algae.'),S('fish','Carp','H','fish','#e0a458',120,.03,['algae','reed'],'Plant-eating fish.'),S('frog','Frogs','H','quad','#5fa84a',60,.025,['zoo'],'Eat tiny prey.'),
 S('pike','Pike','C','fish','#6c8f5a',12,.015,['fish','frog'],'Ambush fish predators.'),S('bact','Aquatic bacteria','D','fungus','#e8d9b5',200,.05,[],'Recycle nutrients; low oxygen when polluted.')]},
marine:{name:'Coastal and marine',lat:-18,lon:150,topt:22,tw:9,amp:5,aquatic:true,sky:['#5aa9d6','#cdeaf3'],ground:'#e0cf9d',env:{temp:22,rain:40,sun:70,fert:50,water:100,poll:8,human:10,habitat:85},
 sp:[S('grass','Seagrass','P','aqua','#3f9f6a',300,.035,[],'Nurseries for fish.'),S('kelp','Kelp and algae','P','aqua','#7a8f3a',260,.05,[],'Fast-growing sea plants.'),
 S('krill','Krill','H','insect','#f08a6a',500,.09,['kelp'],'Plankton eaters.'),S('sard','Sardines','H','fish','#9db7c9',140,.035,['kelp','grass'],'Schooling fish.'),S('turtle','Sea turtles','H','fish','#4f8f5a',30,.012,['grass'],'Seagrass grazers.'),
 S('tuna','Tuna','C','fish','#3b5f8a',14,.018,['sard','krill'],'Fast hunters.'),S('shark','Reef sharks','C','fish','#7a8a94',6,.01,['sard','turtle'],'Apex predators.'),S('bact','Marine bacteria','D','fungus','#e8d9b5',200,.05,[],'Recycle nutrients.')]},
urban:{name:'Urban city',lat:35.7,lon:139.7,topt:18,tw:12,amp:10,urban:true,sky:['#9bb7d0','#e9e4d8'],ground:'#5e7d4a',env:{temp:20,rain:40,sun:60,fert:35,water:60,poll:35,human:60,habitat:55},
 sp:[S('tree','Street trees','P','tree','#4a8a3f',90,.025,[],'Shade trees that cool and filter air.'),S('park','Park grass','P','grass','#7aa84a',300,.05,[],'Lawns and green corridors.'),S('flow','Garden flowers','P','flower','#e56b9a',100,.04,[],'Pollinator habitat.'),
 S('pigeon','Pigeons','H','bird','#8a94a0',120,.04,['park'],'Adapted to cities.'),S('rat','Rats','H','quad','#6d5a4a',100,.05,['park'],'Thrive on urban waste.'),S('cat','Stray cats','C','quad','#c9854a',15,.02,['pigeon','rat'],'Urban predators.'),
 S('human','Humans','U','human','#f0c9a0',2000,.0004,[],'Population limited by housing, resources and environmental quality; shapes the whole system.'),S('bact','Composters (bacteria)','D','fungus','#d8c7a0',120,.04,[],'Recycle waste.')]}
};
TW.ENV_LABELS={temp:['Temperature','°C',-30,50],rain:['Rainfall','%',0,100],sun:['Sunlight','%',0,100],fert:['Soil fertility','%',0,100],water:['Water availability','%',0,100],poll:['Pollution','%',0,100],human:['Human activity','%',0,100],habitat:['Habitat size','%',10,100]};
TW.SEASONS=['Spring','Summer','Autumn','Winter'];
})();
