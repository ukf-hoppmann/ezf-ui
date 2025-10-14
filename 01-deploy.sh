#!/bin/bash

while getopts "b:v:m:" opt; do
    case $opt in
        b)
            originBranch="$OPTARG"
            ;;
        v)
            versionUpdate="$OPTARG"
            ;;
        *)
            echo "Usage: $0 -b <originBranch> -v <versionUpdate>"
            exit 1
            ;;
    esac
done
shift $((OPTIND -1))




#### print chosen options
echo "Chosen options:"
echo "Origin Branch: $originBranch"
echo "Version Update: $versionUpdate"



############################################
######## Check if options are valid ########
############################################

#### check if branch option exists
if [ -n "$originBranch" ]; then

    if [ -z "$versionUpdate" ]; then
        echo "ERROR:"
        echo "If branch option is chosen, versionUpdate option is also required."
        exit 1
    fi


    if ! git show-ref --verify --quiet refs/heads/"$originBranch"; then
        echo "ERROR:"
        echo "Branch '$originBranch' does not exist."
        exit 1
    fi
fi


#### version update selection
if [ -n "$versionUpdate" ]; then

    options=('major' 'minor' 'patch' 'deploy')
    valid=false
    for opt in "${options[@]}"
    do
        if [[ ${versionUpdate} == ${opt} ]]
        then
            valid=true
        fi
    done

    if ! $valid
    then
        echo -e "ERROR:"
        echo "No valid option chosen"
        echo "Valid options are: ${options[*]}"
        exit 1
    fi
fi




##################################
######## Define functions ########
##################################


run_merge() {
    echo -e "\n#### Merging branch '$originBranch' into current branch"
    git merge "$originBranch"
    if [ $? -ne 0 ]; then
        return 1
    fi

    return 0
}



run_deploy() {
    echo -e "\n#### Running build script"
    # building 
    npm run build
    if [ $? -ne 0 ]; then
        return 1
    fi

    ### copy .env
    echo -e "\n#### Copy .env"
    cp .env dist/.env
    if [ $? -ne 0 ]; then
        return 1
    fi

    return 0
}



run_versionUpdate() {

    if [ ${versionUpdate} == "deploy" ]; then
        echo -e "\n#### No version update chosen."
        return 0
    fi

    echo "Updating the version number on ${versionUpdate}."
    node updateVersion.ts --${versionUpdate} || return 1
    return 0
}


run_git_push() {
    echo -e "\n#### Pushing changes to remote repository"
    git push
    if [ $? -ne 0 ]; then
        return 1
    fi

    return 0
}




############################################
######## Merging from origin branch ########
############################################

#### merge branch into current branch
if [ -n "$originBranch" ]; then

    if ! run_merge
    then
        echo -e "\n"
        echo -e "#####################################"
        echo -e "#### Merge failed. Resolve conflicts and try again."
        exit 1
    fi

    if ! run_deploy
    then
        echo -e "\n"
        echo -e "#####################################"
        echo -e "#### Tool not build. Check for errors"
        exit 1
    fi

    if ! run_versionUpdate
    then
        echo -e "\n"
        echo -e "#####################################"
        echo -e "#### Version update failed. Check for errors"
        exit 1
    fi

    if ! run_git_push
    then
        echo -e "\n"
        echo -e "#####################################"
        echo -e "#### Push failed. Check for errors"
        exit 1
    fi


fi


###########################################
######## updating the version only ########
###########################################

if [ -z "$originBranch" ] && [ -n "$versionUpdate" ]; then

    if ! run_versionUpdate
    then
        echo -e "\n"
        echo -e "#####################################"
        echo -e "#### Version update failed. Check for errors"
        exit 1
    fi

    # if ! run_git_push
    # then
    #     echo -e "\n"
    #     echo -e "#####################################"
    #     echo -e "#### Push failed. Check for errors"
    #     exit 1
    # fi

fi












exit 0