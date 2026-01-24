import { execSync } from 'child_process';
import path from 'path';

async function main() {
    const moveDir = path.resolve(__dirname, '../move');
    console.log(`Deploying from ${moveDir}...`);

    console.log('Building Move Package...');
    // This assumes the user has 'sui' CLI installed and in path.
    // We capture the output JSON to parse the package ID.
    try {
        const output = execSync('sui client publish --gas-budget 100000000 --json', {
            cwd: moveDir,
            encoding: 'utf-8'
        });

        const result = JSON.parse(output);
        const packageId = result.objectChanges.find((c: any) => c.type === 'published')?.packageId;

        if (!packageId) {
            console.error('Could not find package ID in publish output.');
            console.log(output);
            return;
        }

        console.log('\nSUCCESS! Package Published.');
        console.log('Package ID:', packageId);

        // You would typically save this to a config file for the client to use.
        console.log('\nCopy this Package ID to your client config!');
    } catch (e: any) {
        console.error('Deployment validation failed:', e.message);
        console.log('Ensure you have sufficient gas and the SUI CLI configured for the active network.');
    }
}

main();
