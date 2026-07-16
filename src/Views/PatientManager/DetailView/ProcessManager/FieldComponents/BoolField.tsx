import { Box, FormControl, FormControlLabel, FormLabel, MenuItem, Radio, RadioGroup, Switch, TextField } from "@mui/material";
import { FieldOptionTypes, IFieldOption, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { slotPropsBuilder, slotPropsChoices } from "../../../../../Redux/Styling/SlotProps";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";


interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField, setIsPersisted: boolean) => void;
}



export default function BoolField(props: IFieldProps) {
    const {field, updateFieldValue, persistField} = props

    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

	// const hasThreeStates = field.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.ThreeStateBoolean && option.active === true) ?? false

	// extract the used preset
	const presetTrue = field.field_options?.find((option: IFieldOption) => option.option === FieldOptionTypes.BoolPresetTrue && option.active === true)
	const presetFalse = field.field_options?.find((option: IFieldOption) => option.option === FieldOptionTypes.BoolPresetFalse && option.active === true)
	const preset = presetTrue ?? presetFalse ?? null




    const handleRadioClick = (clickedValue: boolean) => {
        const newValue =
        field.field_value === clickedValue
            ? null
            : clickedValue

        updateFieldValue({ field, newValue, persistField })
    }

	const handleThreeRadioClick = (selectedValue: string) => {

		let newValue = null
		switch (selectedValue) {
			case "true":
				newValue = true
				break
			case 'false':
				newValue = false
				break
		}
			
		updateFieldValue({ field, newValue, persistField })
	}

    const radioState = () => {
        switch (field.field_value) {
            case true:
                return "true"
            case false:
                return "false"
            default:
                return ""
        }
    }





	const twoState = () => {

		return(
			<FormControlLabel
				label={field.field_label}
				control={
					<Switch
						slotProps={slotPropsBuilder([
							slotPropsChoices.addSeleniumIdToinput(seleniumId),
						])}
						checked={field.field_value === true}
						onChange={(e) => {
							updateFieldValue({
								field,
								newValue: e.target.checked,
								persistField,
							});
						}}
					/>
				}
			/>
		)
	}




	const threeState = () => {
		return (
			<Box sx={{border: '1px solid red'}}>
				<TextField
					label={field.field_label}
					fullWidth
					select
					onChange={(e) => {
						let newValue: boolean | null = null;
						switch (e.target.value) {
							case "true":
								newValue = true;
								break;
							case "false":
								newValue = false;
								break;
						}
						updateFieldValue({ field, newValue, persistField });
					}}
					value={radioState()}
				>
					<MenuItem value={""} key="null" children={"No Selection"} />
					<MenuItem value={"true"} key="true" children={"TRUE"} />
					<MenuItem value={"false"} key="false" children={"FALSE"} />
				</TextField>







				<FormControl>
					<FormLabel children={field.field_label} />

					<RadioGroup
						row
						value={radioState()}
						onChange={(_, selectedValue) =>
							handleThreeRadioClick(selectedValue)
						}
					>
						<FormControlLabel
							control={
								<Radio
									onClick={() => handleRadioClick(false)}
								/>
							}
							value={false}
							label="False"
							labelPlacement="bottom"
						/>
						<FormControlLabel
							control={
								<Radio
									onClick={() => handleRadioClick(false)}
								/>
							}
							value={""}
							label="No Selection"
							labelPlacement="bottom"
						/>
						<FormControlLabel
							control={
								<Radio
									onClick={() => handleRadioClick(false)}
								/>
							}
							value={true}
							label="True"
							labelPlacement="bottom"
						/>
					</RadioGroup>
				</FormControl>



				<Box sx={{display: 'flex'}} />


				<FormControl>
					<FormLabel children={field.field_label} />
						<RadioGroup row value={radioState()}>
							<FormControlLabel
								control={
									<Radio onClick={() => handleRadioClick(false)} />
								}
								value="false"
								label="False"
								labelPlacement="bottom"
							/>
							<FormControlLabel
								control={
									<Radio onClick={() => handleRadioClick(true)} />
								}
								value="true"
								label="True"
								labelPlacement="bottom"
							/>
						</RadioGroup>
				</FormControl>
			</Box>
		);
	}





    return (
		<TextField
					label={field.field_label}
					fullWidth
					select
					onChange={(e) => {
						let newValue: boolean | null = null;
						switch (e.target.value) {
							case "true":
								newValue = true;
								break;
							case "false":
								newValue = false;
								break;
						}
						updateFieldValue({ field, newValue, persistField });
					}}
					value={radioState()}
				>
					<MenuItem value={""} key="null" children={"No Selection"} />
					<MenuItem value={"true"} key="true" children={"TRUE"} />
					<MenuItem value={"false"} key="false" children={"FALSE"} />
				</TextField>
		// hasThreeStates 
		// 	? threeState()
		// 	: twoState()
	);
}

