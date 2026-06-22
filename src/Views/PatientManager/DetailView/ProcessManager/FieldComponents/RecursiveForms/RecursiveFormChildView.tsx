
/**
 * This component renders a view for a recursive form, allowing users to navigate through nested forms using breadcrumbs and providing options to save, go back, or close the form.
 *
 * @component
 * @param {IRecursionFieldViewProps} props - The properties for the recursive form view.
 * @param {IForm[]} props.recursionFormsList - The list of forms in the recursive form hierarchy.
 * @param {RecursiveFormApi} props.recursiveFormApi - The API for managing the recursive form state.
 * @returns {JSX.Element} The rendered view for the recursive form.
 */

import { CheckCircle, ContentCopy, ErrorOutlineOutlined, MoreVert } from "@mui/icons-material"
import { Box, Breadcrumbs, Button, Grid, IconButton, Menu, MenuItem, Stack, Typography } from "@mui/material"
import React, { MouseEvent, useState } from "react"
import { useTranslation } from "react-i18next"
import { objectLogger } from "../../../../../../General/Logging/logger"
import { usePostChildFormValuesMutation } from "../../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { selectIsChildFormPersisted } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore"
import {FormComponent} from "../../FormComponents/FormComponent"
import useRecursiveFormApi from "./RecursiveFormApi"
import { validateForm } from "../../Utils/validateEntries"
import { IAlertInfo } from "../../../../../../Redux/Entities/ModalEntities"
import { setAlertMessage } from "../../../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice"
import { FieldOptionTypes, IFieldOption } from "../../../../../../Redux/Entities/ProcessManagerEntities"
interface IRecursionFieldViewProps {
    childFormValueId: string
}

export function RecursiveFormView({childFormValueId}: IRecursionFieldViewProps) {
    const {recursiveFormApi} = useRecursiveFormApi()

    return (
        <Stack spacing={2}>
            
            <ChildListBreadcrumbs chidlFormValueId={childFormValueId} />

            <FormComponent
                curForm={recursiveFormApi.getFormById(childFormValueId)} 
                updateFieldValue={recursiveFormApi.updateFieldValue}
                recursiveFormApi={recursiveFormApi}
                persistField={recursiveFormApi.persistField}
            />

            <FormButtons childFormValueId={childFormValueId} />

        </Stack>
    )
}




/**
 * This component renders breadcrumbs for navigating through a hierarchy of child forms in a recursive form view. Each breadcrumb represents a child form, and clicking on a breadcrumb allows the user to navigate back to that form. The breadcrumbs also indicate whether each child form has been persisted (saved) or not.
 * It also includes an more menu for copying the current form value
 * @returns A React component that renders the breadcrumbs for the recursive form view.
 */
function ChildListBreadcrumbs ({chidlFormValueId}: {chidlFormValueId: string}) {

    const {recursiveFormApi, recursiveFormIdList} = useRecursiveFormApi()
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)

    const isSingleChildFormValue = recursiveFormApi.getParentFieldByFormValueId(chidlFormValueId)?.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.SingleChildFormValue) ?? false


    function RecursiveFormBreadcrumbItem({ formValueId }: { formValueId: string }) {
        const isPersisted = useAppSelector(state => selectIsChildFormPersisted(state, formValueId))
        return isPersisted
            ? <CheckCircle
                color="success"
                data-seleniumtestid="seleniumId-RecursiveFormSavedIndicator"
            />
            : <ErrorOutlineOutlined color="primary" />
    }

    return (
		<Grid container>
			<Grid>
				<Breadcrumbs aria-label="Recursive Form Breadcrumbs">
					{recursiveFormIdList.map((formValueId) => (
						<Box
							onClick={() =>
								recursiveFormApi.removeFormsFromIndex(
									recursiveFormIdList.indexOf(formValueId) +
										1,
								)
							}
						>
							<Stack
								sx={{ alignItems: "center" }}
								direction="row"
								spacing={1}
							>
								<RecursiveFormBreadcrumbItem
									formValueId={formValueId}
								/>

								<Typography
									variant="caption"
									children={
										recursiveFormApi.getParentFieldByFormValueId(
											formValueId,
										)?.field_label ??
										recursiveFormApi.getFormById(
											formValueId,
										)?.form_label
									}
								/>
							</Stack>
						</Box>
					))}
				</Breadcrumbs>
			</Grid>

			<Grid size="grow" />

			<Grid>
                {isSingleChildFormValue
                    ? null
                    : <IconButton
                        onClick={(event: MouseEvent<HTMLElement>) =>
                            setMenuAnchor(event.currentTarget)
                        }
                        children={<MoreVert />}
                    />
                }
				
				<MoreMenu
					menuAnchor={menuAnchor}
					setMenuAnchor={setMenuAnchor}
				/>
			</Grid>
		</Grid>
	);
}




function MoreMenu({menuAnchor, setMenuAnchor}: {menuAnchor: null | HTMLElement, setMenuAnchor: React.Dispatch<React.SetStateAction<null | HTMLElement>>}) {

    const {t} = useTranslation()
    const {recursiveFormApi} = useRecursiveFormApi()

    const onCopy = () => {
        const copiedForm = recursiveFormApi.copyCurrentForm()
        if (!copiedForm) return
        recursiveFormApi.replaceCurrentChildForm({newForm: copiedForm})
        setMenuAnchor(null)
    }

    return (
        <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
            }}
        >
        
        <MenuItem onClick={onCopy}>
                <ContentCopy sx={{ mr: 1 }} />
                {t("general.buttons.copy")}
            </MenuItem>
        </Menu>
    )



}




/**
 * This component renders the action buttons for a recursive form, allowing users to save the current form values or navigate back to the previous form in the hierarchy.
 *
 * @param props - The properties for the FormButtons component.
 * @param props.childFormValueId - The unique identifier for the current child form whose values are being managed.
 * @returns A React component that renders the action buttons for the recursive form.
 */
function FormButtons({childFormValueId}: {childFormValueId: string}) {

    const [postChildFormValues] = usePostChildFormValuesMutation()
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    const {recursiveFormApi} = useRecursiveFormApi()
    const { t } = useTranslation()
    const dispatch = useAppDispatch()
    
    const handleSave = async () => {

        
        

        const currentForm = recursiveFormApi.getFormById(childFormValueId);
        if (!curProcess || !curPatient || !curProcess.process_id || !currentForm) return

        // validate if all field meet all requirements 
        // if not give feedback
        const formValidationResult = validateForm(currentForm)
        const userMessage = () => {
            const bulletPoints = [...formValidationResult.errorSet]
                .map((error) => `• ${error}`)
                .join('\n');
            return (
                t('errors.validationErrors.userMessage') +
                '\n\n' +
                bulletPoints
            );
        }
        if (!formValidationResult.isValid) {
            
            const alertObject: IAlertInfo = {
                alertType: "error",
                modalHeader: t('errors.validationErrors.modalHeader'),
                userMessage: userMessage()
            }
            dispatch(setAlertMessage({ alertObject: alertObject }))
            return
        }


        const postArgs: Parameters<typeof postChildFormValues>[0] = {
            isNew: false,
            processValueId: curProcess.process_value_id ?? null,
            patientId: curPatient.id,
            processId: curProcess.process_id, 
            childForm: currentForm,
        };

        try {
            await postChildFormValues(postArgs).unwrap()
            .then(() => {
                // after saving the current form, set cur child form as persisted in the redux state
                
                // Remove field_extensions from all fields and set it in currentForm
                let curFormCopy = structuredClone(currentForm)
                curFormCopy.form_fields?.forEach(field => {
                    if (field.field_extensions) {
                        delete field.field_extensions;
                    }
                });
                recursiveFormApi.replaceCurrentChildForm({newForm: curFormCopy})
                recursiveFormApi.setCurChildFormPersisted(true)
            })

        } catch (error) {
            objectLogger({
                logLevel: 'error',
                element: 'RecursiveFormView - handleSave',
                action: 'Saving child form values failed',
                logObject: postArgs,
                message: 'An error occurred while saving child form values',
            })
        }
        
    }

    return (
        <Grid
                container 
                spacing={2}
                sx={{justifyContent: 'flex-end'}}
                aria-label="Recursive Form Actions"
                data-seleniumtestid="seleniumId-RecursiveFormActions"
            >
                <Grid 
                    children={
                        <Button
                        data-seleniumtestid="seleniumId-RecursiveFormBackButton"
                        children={t("general.buttons.goBack")} 
                        onClick={recursiveFormApi.removeLastForm}  
                        />
                    }
                />
                <Grid size={'grow'} />
                <Grid
                    children={
                        <Button
                            data-seleniumtestid="seleniumId-RecursiveFormSaveButton"
                            children={t("general.buttons.save")} 
                            onClick={() => { handleSave()}}
                        />
                    }
                />
                <Grid size={'grow'} />
            </Grid>
    )
}

