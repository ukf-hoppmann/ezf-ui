#!/bin/bash



options=('major', 'minor', 'patch')


if [[ ${options[@]} =~ $1 ]]
then
    echo "Updateing the version number on ${1}."
    node updateVersion.ts --$1
    echo $1

elif [[ $i == 'orig' ]]
then
    echo "Not updateing the version number!"
else
    echo "no valid option"
    echo "Valid options are \"major\", \"minor\", \"patch\" and \"orig\""
    exit 1
fi




echo "#### Pulling newest version from github"
git pull

echo -e "\n#### Running build script"
npm run build

echo -e "\n#### Copy .env"
cp .env dist/.env


echo -e "\n#### Build complete"