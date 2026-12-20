import bcrypt from 'bcryptjs';
import readline from 'node:readline';

const BCRYPT_ROUNDS = 12;

async function readPassword(): Promise<string> {
  const fromArgs = process.argv.slice(2).join(' ').trim();
  if (fromArgs) return fromArgs;

  if (!process.stdin.isTTY) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks).toString('utf8').trim();
  }

  return new Promise<string>((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const output = rl as unknown as { _writeToOutput?: (text: string) => void };
    const originalWrite = output._writeToOutput?.bind(rl);
    output._writeToOutput = (text: string) => {
      if (text.includes('\n') || text.includes('\r')) originalWrite?.(text);
      else process.stdout.write('*');
    };
    rl.question('Пароль администратора: ', (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main(): Promise<void> {
  const password = await readPassword();
  if (password.length < 8) {
    console.error('Пароль должен быть не короче 8 символов.');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  console.log('\nADMIN_PASSWORD_HASH=' + hash);
  console.log('\nСкопируйте строку в .env или в переменные окружения Layero. Сам пароль нигде не сохраняется.');
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Не удалось создать хэш пароля');
  process.exit(1);
});
