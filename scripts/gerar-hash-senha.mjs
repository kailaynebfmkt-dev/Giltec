// Gera o valor da variável ADMIN_MASTER_HASH sem guardar a senha em lugar nenhum.
// Uso:  npm run senha-master      (pergunta a senha no terminal)
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stderr });
const senha = (process.env.SENHA_NOVA ?? (await rl.question("Senha do administrador master: "))).normalize("NFKC");
rl.close();

if (senha.length < 8) {
  console.error("Use pelo menos 8 caracteres.");
  process.exit(1);
}

const sal = randomBytes(16);
console.log(`ADMIN_MASTER_HASH=scrypt:${sal.toString("hex")}:${scryptSync(senha, sal, 64).toString("hex")}`);
