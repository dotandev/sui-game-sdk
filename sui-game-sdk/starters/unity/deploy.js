#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

async function main() {
    const moveDir = path.resolve(__dirname, '../move');
    console.log(`Deploying from ${moveDir}...`);

    console.log('Building Move Package...');
    try {
        const output = execSync('sui client publish --gas-budget 100000000 --json', {
            cwd: moveDir,
            encoding: 'utf-8'
        });

        const result = JSON.parse(output);
        const packageId = result.objectChanges.find((c) => c.type === 'published')?.packageId;
        const adminCap = result.objectChanges.find((c) => c.objectType?.includes('GameAdmin'))?.objectId;

        if (!packageId) {
            console.error('Could not find package ID in publish output.');
            console.log(output);
            return;
        }

        console.log('\nSUCCESS! Package Published.');
        console.log('Package ID:', packageId);
        if (adminCap) console.log('Admin Cap:', adminCap);

        console.log('\nUpdate HeroManager.cs:');
        console.log(`public string GamePackageId = "${packageId}";`);
    } catch (e) {
        console.error('Deployment failed:', e.message);
        console.log('Ensure you have sufficient gas and the SUI CLI configured.');
    }
}

main();
