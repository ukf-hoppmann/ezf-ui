import { CheckCircleOutlineOutlined, RadioButtonUnchecked } from "@mui/icons-material";
import { CustomCellRendererProps } from "ag-grid-react";

export function CustomCheckBox(params: CustomCellRendererProps): React.ReactNode {
	return params.value ? <CheckCircleOutlineOutlined /> : <RadioButtonUnchecked />;

}
