import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
        const packageId = result.objectChanges.find((c: any) => c.type === 'published')?.packageId;
        const adminCap = result.objectChanges.find((c: any) => c.objectType?.includes('GameAdmin'))?.objectId;

        if (!packageId) {
            console.error('Could not find package ID in publish output.');
            console.log(output);
            return;
        }

        console.log('\nSUCCESS! Package Published.');
        console.log('Package ID:', packageId);
        if (adminCap) console.log('Admin Cap:', adminCap);

        console.log('\nUpdate your .env.local file:');
        console.log(`NEXT_PUBLIC_PACKAGE_ID=${packageId}`);
        if (adminCap) console.log(`NEXT_PUBLIC_ADMIN_CAP=${adminCap}`);
    } catch (e: any) {
        console.error('Deployment failed:', e.message);
        console.log('Ensure you have sufficient gas and the SUI CLI configured.');
    }
}

main();
