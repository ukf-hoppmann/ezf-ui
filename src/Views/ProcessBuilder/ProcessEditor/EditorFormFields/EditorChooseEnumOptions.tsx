import { AddCircle, Visibility, VisibilityOff } from "@mui/icons-material"
import { Chip, IconButton, List, ListItem, Paper, Stack, TextField, Tooltip } from "@mui/material"
import { useEffect, useRef, useState } from "react"
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities"
import { createNewEnumOption, FieldTypes, IEnumOption, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch } from "../../../../Redux/ReduxStore"
import { GetFieldIcon } from "../../ProcessBuilderHelper/IconChooser"
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext"
import { ConfirmationBody } from "../../../Basics/RootLayout/Modals/ConfiModal"
import { useModals } from "../../../Basics/RootLayout/Modals/ModalProvider"


interface EditorChooseEnumOptionsProps {
    curField: IFormField
}



export function EditorChooseEnumOptions(props: EditorChooseEnumOptionsProps) {

    const {curField} = props
    const {persistField} = useProcessBuilderContext()
    const {openConfirmationDialog} = useModals()


    const addOptionsToEnumField = async () => {

        // Define the modal body 
        interface IReturnData {
			curField: IFormField;
		}

        const editEnumOptionsModalBody: ConfirmationBody<IReturnData> = ({
            data,
            updateData,
        }) => {
            const [optionList, setOptionList] = useState<IEnumOption[]>(
                data.curField.enum_options ?? [],
            );
            const [pendingFocusOptionId, setPendingFocusOptionId] = useState<
                string | null
            >(null);

            // update the field's enum options with the current option list whenever it changes
            useEffect(() => {
                updateData({
                    curField: {
                        ...data.curField,
                        enum_options: optionList,
                    },
                });
                // data.curField.enum_options = optionList
            }, [optionList]);

            // function to add a new enum option set the new option as active by default and give it a position value that puts it at the end of the list
            const addOption = () => {
                const newOption = createNewEnumOption();
                newOption.position =
                    optionList.length > 0
                        ? Math.max(...optionList.map((opt) => opt.position ?? 0)) + 1
                        : 0;
                setOptionList((prev) => [...prev, newOption]);
                setPendingFocusOptionId(newOption.id);
            };

            // function to update an existing enum option
            const updateOption = (updatedOption: IEnumOption) => {
                setOptionList((prev) =>
                    prev.map((option) =>
                        option.id === updatedOption.id ? updatedOption : option,
                    ),
                );
            };

            // render the list of options and the add button. Changes to the options are handled in the ListEntry component and persisted when the modal is closed with the confirm button.

            return (
                <List dense>
                    {optionList.map((option) => (
                        <EnumOptionListEntry
                            key={option.id}
                            option={option}
                            onChange={updateOption}
                            shouldFocus={pendingFocusOptionId === option.id}
                            onFocused={() => setPendingFocusOptionId(null)}
                        />
                    ))}
                    <EnumOptionListEntry
                        key={"New_field"}
                        isAddNewRow
                        onAddNew={addOption}
                        option={createNewEnumOption()} // dummy option, won't be used in the add new row
                        onChange={() => {}}
                    />
                </List>
            );
        };




        const curFieldCopy = structuredClone(curField) as IFormField // create a copy of the current field to prevent changes in the modal from directly affecting the preview before confirming changes in the modal

        const response = await openConfirmationDialog<IReturnData>(
            {
            modalHeader: "Add options for selection field.",
            userMessage: "Define the options for this selection field.",
            alertType: undefined,
            body: editEnumOptionsModalBody,
            initialData: {
                curField: curFieldCopy
            }
        })

        if (response.buttonSelection && response.data) {
                persistField(response.data.curField)
        }

    }


    return (
        <Tooltip title="Add options for selection fields" arrow>
            <IconButton
                children={<GetFieldIcon fieldType={FieldTypes.Enum} size="large"/>}
                onClick={() => addOptionsToEnumField()}
            />
        </Tooltip>
    )
}










// This component render a single enum option. 
// It also provides a button for addin a new enum option and handles the active state of the option. Changes to the option are persisted when the modal is closed with the confirm button.
// Keep this component at file-scope so React doesn't remount it on every parent re-render
// (which would cause TextField focus to be lost while typing).

function EnumOptionListEntry(props: {
    option: IEnumOption;
    onChange: (updated: IEnumOption) => void;
    onAddNew?: () => void;
    isAddNewRow?: boolean;
    shouldFocus?: boolean;
    onFocused?: () => void;
}) {
    const { option, onChange, onAddNew, isAddNewRow, shouldFocus, onFocused } = props;
    const optionInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!shouldFocus || !option.active) {
            return;
        }

        optionInputRef.current?.focus();
        optionInputRef.current?.select();
        onFocused?.();
    }, [onFocused, option.active, shouldFocus]);

    if (isAddNewRow) {
        return (
            <ListItem>
                <Paper variant="elevation" 
                    sx={{
                        width: '100%',
                        p: 1,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                >
                    <Chip
                        icon={<AddCircle />}
                        label="Add new option"
                        onClick={() => onAddNew?.()}
                    />
                </Paper>
            </ListItem>
        );
    }

    const toggleActive = () => {
        onChange({ ...option, active: !option.active });
    };

    return (
        <ListItem>
            <Paper variant="elevation" sx={{ width: '100%', padding: 1 }}>
                {option.active ? (
                    <Stack
                        sx={{
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}
                        direction="row"
                        spacing={1}
                    >
                        <IconButton children={<Visibility />} onClick={toggleActive} />
                        <TextField
                            label="Active option"
                            value={option.option}
                            variant="standard"
                            size="small"
                            fullWidth
                            inputRef={optionInputRef}
                            onChange={(e) => {
                                onChange({ ...option, option: e.target.value });
                            }}
                        />
                    </Stack>
                ) : (
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}
                    >
                        <IconButton children={<VisibilityOff />} onClick={toggleActive} />
                        <TextField
                            disabled
                            variant="standard"
                            label="Inactive option"
                            value={option.option}
                            fullWidth
                        />
                    </Stack>
                )}
            </Paper>
        </ListItem>
    );
}
