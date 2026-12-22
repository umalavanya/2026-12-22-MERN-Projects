const fs =  require('fs');
const path = require('path');

//path.join safely builds the absolute path regardless of OS
const DATA_DIR = path.join(__dirname,'..','data');
const DATA_FILE = path.join(DATA_DIR, 'tasks.json');

async function ensureFile(){
    try{
        await fs.access(DATA_FILE);
    } catch {
        await fs.mkdir(DATA_DIR, {recurisve: true});
        await fs.writeFile(DATA_FILE, '[]','utf-8');
    }
}

async function readTasks(){
    await ensureFile();
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
}

async function writeTasks(tasks){
    await ensureFile();
    await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8') ;

}

module.exports = {readTasks, writeTasks, DATA_FILE}