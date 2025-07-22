import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";


interface IProcessPreviewProps {
    processTemplate: IProcess;
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate } = props;

    return (
        
        <div>
            <h2>Process Preview</h2>
            <pre>{JSON.stringify(processTemplate, null, 2)}</pre>
        </div>
    );
}
