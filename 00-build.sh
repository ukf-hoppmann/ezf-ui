#!/bin/bash

#### checkcing if option is set
options=('major' 'minor' 'patch' 'orig')
valid=false
for opt in "${options[@]}"
do
    if [[ $1 == ${opt} ]]
    then
        valid=true
    fi
done

if ! $valid
then
    echo -e "WARING:"
    echo "No valid option chosen"
    echo "Valid options are \"major\", \"minor\", \"patch\" and \"orig\""
    exit 1
fi

#### pulling from git
if $valid
then
    echo "#### Pulling newest version from github"
    git pull || valid=false
fi

#### run build
if $valid
then
    echo -e "\n#### Running build script"
    npm run build || valid=false
fi


#### copy .env
if $valid
then
    echo -e "\n#### Copy .env"
    cp .env dist/.env || valid=false
fi


######## update version
if $valid
then
    versionOpts=('major' 'minor' 'patch')
    for opt in "${versionOpts[@]}"
    do
        if [[ $1 == ${opt} ]]
        then
            echo "Updating the version number on ${1}."
            node updateVersion.ts --$1 || version=false
        elif [[ $1 == 'orig' ]]
        then
            echo "Not updateing the version number!"
        fi
    done
fi




#### give feedback if build was successful
if $valid
then
    echo -e "\n#### Build complete"
else
    echo "######################"
    echo -e "\n#### ERROR: An error occured during building"
fi