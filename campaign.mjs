import { sector, item } from "./src/engine/levels.ts";
import { writeFileSync } from "node:fs";
const plans = [
  "aoaspa ogsapo seagmpo aotuspe osoamgep mgeptsoa aospgzezez",
  "albespg lesmpag lbgepmse gltbeapl blmgspeal ebllpomsgb lbgspzelzez",
  "utapoge tgusempo guatepob umgetpusu otubgepmu gtupeumgte utpegzumzez",
  "saotpesg osebmptg tsgopeasm smoetpgbg soebmtpsoe gebstposmtb stoepzbgzez",
  "rmaegpsr mrgoebpr ermgsprgo brmgrteps rmogebsprm gerbmoprge rgertpbmrog rmbepzrgzez",
  "wmoepsbg mswgteop wbepsomwg etmwgpbsoe wgwmeptgbm sowbgeomptw wtegbmwpoeg wmsepzgtzez",
  "umrgspea grumepsg mreugpmtg sgmroebpum umgetprmgue germbupsgme rumbgtepmger umrepzgmzez",
  "wmblpegt mwltgepbu bgtwlempsg lwemgpbtum wgmbleptgwo mtwgebpulmge wegmtblpugem lwgepzmwzez",
];
const names = [
  "Primeros pasos|Entre margaritas|Pétalos al vuelo|Bajo la cerca|Charcos de abril|El gran salto|El rey del jardín",
  "Roble viejo|Verdes lianas|Copas al viento|Ramas rotas|Bosque profundo|Atajo de musgo|La gran ardilla",
  "La entrada|Agua abajo|Cobre y vapor|El colector|Bajo la ciudad|Contracorriente|La guardiana",
  "Desayuno|Pan tostado|Entre cucharas|Sal y pimienta|Vasos de cristal|Migas voladoras|Batido sorpresa",
  "Primer hielo|Nieve polvo|Paso helado|Ventisca|El glaciar|Avalancha|La cumbre|Bola de nieve",
  "La cadena|Cajas sorpresa|El taller|Sin frenos|Resortes|A toda cuerda|Turno de noche|El autómata",
  "Orilla dorada|Mar de espuma|Marea baja|Surf al sol|Arrecife|Bahía secreta|El faro|Tenazas",
  "Puente levadizo|Galería lunar|Bajo llave|El gran salón|Magia azul|La mazmorra|Última torre|Dulces sueños",
];
let id = 0;
plans.forEach((p, world) =>
  p.split(" ").forEach((plan, i) => {
    id++;
    const items = [];
    let x = 320;
    let phase = 0;
    Array.from(plan).forEach((c, n) => {
      const width = 660 + ((n * 91 + id * 71) % 190);
      items.push(...sector(world, x, c, c === "z" ? phase++ : id + n));
      if (n && n % 4 === 0) items.push(item(x, "check"));
      if ([0, Math.floor(plan.length / 2), plan.length - 1].includes(n)) {
        const high = "sawl".includes(c);
        items.push(
          item(
            x + (high ? 460 : 555),
            "acorn",
            high
              ? c === "s"
                ? 231
                : c === "a"
                  ? 138
                  : 191
              : c === "u"
                ? -38
                : n === 0
                  ? 78
                  : 45,
          ),
        );
      }
      if (c === "u")
        items
          .filter((a) => a.k === "acorn" && a.x === x + 555)
          .forEach((a) => (a.x = x + 441));
      if ("oegz".includes(c))
        for (let j = -1; j <= 1; j++)
          items.push(
            item(
              x + 345 + 66 * j,
              "nut",
              c === "z" ? 206 - 30 * j * j : 135 - 44 * j * j,
            ),
          );
      if ("ambs".includes(c)) {
        const height = c === "s" ? 202 : 108;
        for (const pos of [256, 311, 428])
          items.push(item(x + pos, "nut", height + 32));
      }
      if (n && "abm".includes(c) && id > 5) items.push(item(x + 355, "block"));
      const terrain = ["", "", "flow", "", "ice", "belt", "tide", "magic"][
        world
      ];
      if (terrain && "ambp".includes(c))
        items.push(item(x + 155, terrain, 0, 350));
      x += width;
    });
    const length = x + 130;
    writeFileSync(
      "src/content/levels/" + id + ".json",
      JSON.stringify(
        {
          name: names[world].split("|")[i],
          id,
          world,
          items,
          length,
          time: Math.ceil(length / 240),
          difficulty: Math.ceil(id / 12),
        },
        null,
        1,
      ),
    );
  }),
);
