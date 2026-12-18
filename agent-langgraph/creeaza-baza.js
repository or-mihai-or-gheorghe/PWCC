// Creează baza SQLite a magazinului, cu tabela produselor
import { DatabaseSync } from "node:sqlite";

const baza = new DatabaseSync("magazin.db");
baza.exec(`
  DROP TABLE IF EXISTS produse;
  CREATE TABLE produse (
    id INTEGER PRIMARY KEY,
    nume TEXT NOT NULL,
    categorie TEXT NOT NULL,
    pret REAL NOT NULL,
    stoc INTEGER NOT NULL
  );
  INSERT INTO produse (nume, categorie, pret, stoc) VALUES
    ('Laptop Aero 14', 'laptop', 3499, 12),
    ('Laptop Nova 15', 'laptop', 4299, 5),
    ('Laptop Titan 16', 'laptop', 6799, 0),
    ('Telefon Orbit S', 'telefon', 1599, 0),
    ('Telefon Pixelia 8', 'telefon', 2899, 20),
    ('Tabletă Slate 11', 'tableta', 1899, 8);
`);
console.log(baza.prepare("SELECT COUNT(*) AS produse FROM produse").get());
