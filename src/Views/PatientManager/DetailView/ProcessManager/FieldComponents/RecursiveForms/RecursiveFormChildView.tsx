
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
import { FieldOptionTypes, IFieldOption } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import { SeleniumIds } from "../../../../../../Tests/Selenium/GeneralHelper/SeleniumIds"
import { FormComponent } from "../../FormComponents/FormComponent"
import { RecursiveFormController } from "./RecursiveFormApi"
interface IRecursionFieldViewProps {
    childFormValueId: string
    recursiveFormController: RecursiveFormController
}

export function RecursiveFormView({childFormValueId, recursiveFormController}: IRecursionFieldViewProps) {
    const {recursiveFormApi} = recursiveFormController

    return (
        <Stack spacing={2}>
            
            <ChildListBreadcrumbs chidlFormValueId={childFormValueId} recursiveFormController={recursiveFormController}/>

            <FormComponent
                curForm={recursiveFormApi.getFormById(childFormValueId)} 
                updateFieldValue={recursiveFormApi.updateFieldValue}
                recursiveFormController={recursiveFormController}
                persistField={recursiveFormApi.persistField}
            />

            <FormButtons childFormValueId={childFormValueId} recursiveFormController={recursiveFormController}/>

        </Stack>
    )
}


/**
 * This component renders breadcrumbs for navigating through a hierarchy of child forms in a recursive form view. Each breadcrumb represents a child form, and clicking on a breadcrumb allows the user to navigate back to that form. The breadcrumbs also indicate whether each child form has been persisted (saved) or not.
 * It also includes an more menu for copying the current form value
 * @returns A React component that renders the breadcrumbs for the recursive form view.
 */
function ChildListBreadcrumbs ({chidlFormValueId, recursiveFormController}: {chidlFormValueId: string, recursiveFormController: RecursiveFormController}) {

    const {recursiveFormApi, recursiveFormIdList} = recursiveFormController
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)

    const isSingleChildFormValue = recursiveFormApi.getParentFieldByFormValueId(chidlFormValueId)?.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.SingleChildFormValue) ?? false


    function RecursiveFormBreadcrumbItem({ formValueId }: { formValueId: string }) {
        const isPersisted = recursiveFormApi.isChildPersistedById(formValueId)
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
                    recursiveFormController={recursiveFormController}
				/>
			</Grid>
		</Grid>
	);
}




function MoreMenu({menuAnchor, setMenuAnchor, recursiveFormController}: {menuAnchor: null | HTMLElement, setMenuAnchor: React.Dispatch<React.SetStateAction<null | HTMLElement>>, recursiveFormController: RecursiveFormController}) {

    const {t} = useTranslation()
    const {recursiveFormApi} = recursiveFormController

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
function FormButtons({childFormValueId, recursiveFormController}: {childFormValueId: string, recursiveFormController: RecursiveFormController}) {

    const {recursiveFormApi} = recursiveFormController
    const { t } = useTranslation()
    

    return (
        <Grid
                container 
                spacing={2}
                sx={{justifyContent: 'flex-end'}}
                aria-label="Recursive Form Actions"
            >
                <Grid 
                    children={
                        <Button
                        data-seleniumtestid={SeleniumIds.process.recursiveFormBackButton}
                        children={t("general.buttons.goBack")} 
                        onClick={recursiveFormApi.removeLastForm}  
                        />
                    }
                />
                <Grid size={'grow'} />
                <Grid
                    children={
                        <Button
                            data-seleniumtestid={SeleniumIds.process.recusiveFormSaveButton}
                            children={t("general.buttons.save")} 
                            onClick={() => { recursiveFormApi.saveChildForm({childFormValueId: childFormValueId}) }}
                        />
                    }
                />
                <Grid size={'grow'} />
            </Grid>
    )
}

