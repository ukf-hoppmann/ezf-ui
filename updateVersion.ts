import { parse } from 'ts-command-line-args';
import fs from 'fs'

interface IArgs {
    major: boolean
    minor: boolean
    patch: boolean
}

const args = parse<IArgs>({
    major: {type: Boolean, defaultOption: false},
    minor: {type: Boolean, defaultOption: false},
    patch: {type: Boolean, defaultOption: false},
})

// read the package.json file
const packageJsonPath = "./package.json"
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
const curVersion: string = packageJson.version
let [major, minor, patch] = curVersion.split(".").map(element => parseInt(element))

// depending on the chosen option update the version
if (args.major) {
    major += 1
    minor = 0
    patch = 0
}

if (args.minor) {
    minor += 1
    patch = 0
}

if (args.patch) {
    patch += 1
}


// write new version
const newVersion = `${major}.${minor}.${patch}`
if (args.major || args.minor || args.patch) {
    packageJson.version = newVersion
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2))
} else {
    console.log("No version update done");
}

