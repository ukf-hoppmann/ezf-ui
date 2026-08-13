
#!/bin/bash


full_description() {
    echo "Builds the EZF backend Docker image and handles tagging."
    echo "version from Cargo.toml unless -n is specified."
}
usage() {
    echo -e "\n\n--------------------\n\n"
    full_description
    
    echo -e "\n"
    echo "Usage: $0 [-n]"#
    echo ""
    echo "Options:"

    echo "  -b    Do not build the image. Assume it is already built."
    echo "  -e    Build environment (dev, test or prod). Default is 'dev'."
    echo "  -u    GitHub username for GHCR login (required)"
    echo "  -t    GitHub token for GHCR login (required)"
    echo "  -g    Use the UKF-kohnke GitHub username for GHCR login"
    echo "  -p    Do not push the image to GHCR"


    echo -e "\n"
    exit 1
}


IMAGE_NAME="et-frontend"
BUILD=true
LOGIN_FILE="Docker/ghcr.login"
BUILD_ENV="dev"
PUSH=true

while getopts "be:u:t:p" opt; do
    case $opt in
        b)  BUILD=false ;;
        e)  
            case "$OPTARG" in
                dev|test|prod)
                    BUILD_ENV="$OPTARG"
                    ;;
                *)
                    echo "Error: Invalid build environment '$OPTARG'. Must be one of: dev or test."
                    usage
                    ;;
            esac
            ;;
        u)  USERNAME="$OPTARG" ;;
        t)  GITHUB_TOKEN="$OPTARG" ;;
        p)  PUSH=false ;;
        *)  usage ;;
    esac
done



BUILDS_TO_PUSH=()








## Run a command and check if the run is successful. If not, exit with an error.
run_and_check() {
    "$@"
    local status=$?
    if [ $status -ne 0 ]; then
        echo "Error: Command failed: $*"
        exit $status
    fi
}



build_image() {

    echo "Building Docker image for environment: $BUILD_ENV"

    run_and_check \
    docker \
    buildx \
    build \
    --platform linux/amd64 \
    . \
    -f Docker/DOCKERFILE \
    -t ${IMAGE_NAME}:local

    return 0
}




retag_image() {
    local version="$1"

    retag() {
        tag=$1
        local BUILD_NAME=ghcr.io/ukf-hoppmann/${IMAGE_NAME}:$tag
        BUILDS_TO_PUSH+=($BUILD_NAME)
        run_and_check docker tag ${IMAGE_NAME}:local $BUILD_NAME

        return 0
    }


    echo "Retagging image with the tag: $version"
    run_and_check retag $version
    run_and_check retag dev
    
    
    if [ "$BUILD_ENV" = "test" ]; then
        echo "Retagging image as stable"
        run_and_check retag stable
    fi
    return 0
}




get_cur_version() {
    local version
    if [ ! -f ./package.json ]; then
        echo "Error: package.json not found."
        exit 1
    fi
    version=$(grep -o '"version": *"[^"]*"' ./package.json | head -n 1 | cut -d '"' -f4)
    if [ -z "$version" ]; then
        echo "Error: Could not extract version from package.json."
        exit 1
    fi
    echo "$version"
}



push_to_ghcr() {
    echo "Pushing images to GitHub Container Registry."

    for BUILD in "${BUILDS_TO_PUSH[@]}"
    do
        run_and_check docker push $BUILD
    done

    return 0
}



login_to_ghcr() {

    is_logged_in_ghcr() {
        docker system info 2>/dev/null | grep -q "ghcr.io"
    }

    #### check for existing login ####
    if is_logged_in_ghcr; then
        echo "✅ Already loged in to GHCR. No token needed."
        return 0
    else 
        #### If not logged in, try to login ####
        echo "🔐 Not yet logged in. Try loggin in..."

    fi

    #### checking if login file exists ####
    if [ -f ${LOGIN_FILE} ]; then
        echo "🔐 Found existing login file. Using it for login..."
        source ${LOGIN_FILE}
    fi



    #### check for username and token ####
    if [ -z "$USERNAME" ]; then
        echo "❌ Error: GitHub username is required for GHCR login."
        usage
        exit 1
    else 
        echo "✅ Using GitHub username: $USERNAME"
    fi


    if [ -z "$GITHUB_TOKEN" ]; then
        echo "❌ GITHUB_TOKEN not provided."
        usage
        exit 1
    else 
        echo "✅ GITHUB_TOKEN is provided."
    fi


    echo "🔐 Login bei GHCR als $USERNAME"
    echo "$GITHUB_TOKEN" | docker login ghcr.io -u "$USERNAME" --password-stdin
}



#######################################
#### The orchestration starts here ####
#######################################
VERSION=$(get_cur_version)

if [ "$BUILD" = true ]; then
    echo "🚧 Building Docker image: $IMAGE_NAME"
    build_image
else
    echo "🚧 Skipping Docker image build as per user request."
fi



echo "🏷️  Current version from package.json: $VERSION"
retag_image "$VERSION"


echo ${BUILDS_TO_PUSH[@]}

if [ "$PUSH" != true ]; then
    echo "🚫 Skipping push to GHCR as per user request."
    echo "✅ Docker image creation completed successfully."
    exit 0
else
    echo "🚀 Preparing to push Docker image to GHCR..."
    login_to_ghcr
    push_to_ghcr 
    # "$VERSION"
fi

echo "✅ Script completed successfully."
