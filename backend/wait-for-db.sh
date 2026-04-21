const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function waitForDatabase() 
{
  const maxRetries = 30;
  const delay = 2000;
  
  for (let i = 0; i < maxRetries; i++) 
  {
    try 
    {
      console.log(`Attempting to connect to database (${i + 1}/${maxRetries})...`);
      await execPromise('node -e "import(\'./models/Models.js\').then(async (m) => { await m.default.User.all(); process.exit(0); })"');
      console.log('✅ Database is ready!');
      return true;
    }
    catch (error) 
    {
      console.log(`Database not ready: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  return false;
}

waitForDatabase().then((ready) => {
  if (ready) {
    exec('npm run dev', { stdio: 'inherit' });
  } else {
    console.error('❌ Could not connect to database');
    process.exit(1);
  }
});