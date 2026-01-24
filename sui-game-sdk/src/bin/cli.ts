#!/usr/bin/env node
import { Command } from 'commander';
import prompts from 'prompts';
import fs from 'fs-extra';
import path from 'path';

const program = new Command();

program
    .name('sui-game-sdk')
    .description('CLI to scaffold Sui Game projects')
    .version('0.0.1');

program
    .command('init')
    .description('Initialize a new game project')
    .action(async () => {
        const response = await prompts([
            {
                type: 'text',
                name: 'projectName',
                message: 'What is the name of your project?',
                initial: 'my-sui-game'
            },
            {
                type: 'select',
                name: 'template',
                message: 'Which starter template would you like?',
                choices: [
                    { title: 'TypeScript (Web/Node)', value: 'starter' },
                    { title: 'Next.js (Web App)', value: 'nextjs' },
                    { title: 'Unity (C# Scripts)', value: 'unity' },
                    { title: 'Godot (GDScript)', value: 'godot' }
                ]
            }
        ]);

        if (!response.template || !response.projectName) return;

        const targetDir = path.join(process.cwd(), response.projectName);
        const templateDir = path.resolve(__dirname, '../starters', response.template === 'starter' ? '../starter' : response.template); // Fix path logic based on structure

        // In installed package: dist/bin/cli.js -> __dirname is dist/bin
        // We need to go up two levels to find 'starter' and 'starters' at root
        let sourcePath = '';
        if (response.template === 'starter') {
            sourcePath = path.resolve(__dirname, '../../starter');
        } else {
            sourcePath = path.resolve(__dirname, '../../starters', response.template);
        }

        if (fs.existsSync(targetDir)) {
            console.error(`Error: Directory ${targetDir} already exists.`);
            process.exit(1);
        }

        console.log(`\nCreating project in ${targetDir}...`);

        try {
            await fs.copy(sourcePath, targetDir);

            console.log('\nSuccess! Created project.');
            console.log(`\ncd ${response.projectName}`);
            if (response.template === 'starter') {
                console.log('npm install');
                console.log('npm run deploy');
            } else if (response.template === 'nextjs') {
                console.log('npm install');
                console.log('cp .env.local.example .env.local');
                console.log('# Edit .env.local with your package ID');
                console.log('npm run dev');
            } else {
                console.log('Follow the README.md instructions to integrate with your engine.');
            }

        } catch (e) {
            console.error('Error creating project:', e);
        }
    });

program.parse();
