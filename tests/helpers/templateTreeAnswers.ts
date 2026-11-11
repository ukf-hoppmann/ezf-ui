/** Answers of `getTreeByProcessId` as the backend delivers them (taken from real answers, shortened). */

/** A template with a subform field that has a subform of its own: „Freeze Organoids“ with „Aliquots“ and „Passage Form“. */
export const organoidsTemplate = {
	active: true,
	current_step: 1,
	process_id: "92817F75-5D2A-4664-8F66-AD150476E37B",
	process_name: "Organoids",
	forms: [
		{
			active: true,
			form_id: "51A8D23F-DD77-4FC7-BB6C-63C4CD612EBA",
			form_label: "Freeze Organoids",
			form_name: "Organoids|$|Freeze Organoids",
			form_position: 0,
			form_fields: [
				{
					active: true,
					field_id: "57D6B05F-EF13-4047-AB1B-0208A2D9334B",
					field_label: "Freeze-O Id",
					field_name: "Organoids|$|Freeze Organoids|$|Freeze-O Id",
					field_options: [{ active: true, id: "A5786BA8-21E3-45C3-A2B9-B18323854EB4", option: "required_field" }],
					field_order: 0,
					field_type: "str",
				},
				{
					active: true,
					field_id: "581D6CAB-8FBB-41AB-A657-C01560912377",
					field_label: "Freeze Date",
					field_name: "Organoids|$|Freeze Organoids|$|Freeze Date",
					field_order: 1,
					field_type: "date",
				},
				{
					active: true,
					child_form_id: "B188DB8B-E737-4DC7-B521-7C726DBC7CE1",
					field_id: "EE3B8185-C50D-4F2B-AECA-F04F0FB14941",
					field_label: "Aliquots",
					field_name: "Organoids|$|Freeze Organoids|$|Aliquots",
					field_options: [
						{
							active: true,
							id: "4738C45F-BCFB-420F-A9F4-5529161E712A",
							option: "child_formvalue_label",
							value: { active: ["e5bc4790-1c7b-41a4-9777-d9cfc68b156e", "8e1f6599-9c17-4dfb-97ae-aa25c5cd743a"] },
						},
					],
					field_order: 2,
					field_type: "form",
					child_forms: [
						{
							active: true,
							form_id: "B188DB8B-E737-4DC7-B521-7C726DBC7CE1",
							form_label: "Aliquots",
							form_name: "Organoids|$|Freeze Organoids|$|Aliquots_child_form",
							form_position: 0,
							form_fields: [
								{
									active: true,
									field_id: "E5BC4790-1C7B-41A4-9777-D9CFC68B156E",
									field_label: "Aliquot Id",
									field_name: "Organoids|$|Freeze Organoids|$|Aliquots_child_form|$|Aliquot Id",
									field_order: 0,
									field_type: "str",
								},
								{
									active: true,
									child_form_id: "AB18D805-0A0D-4A8D-BF59-1D9876EB7370",
									field_id: "99F9B45D-204B-497B-975F-74A642F80CC6",
									field_label: "Passage Form",
									field_name: "Organoids|$|Freeze Organoids|$|Aliquots_child_form|$|Passage Form",
									field_options: [{ active: true, id: "5824F460-3925-494D-9916-D105D6C2E73F", option: "single_child_formvalue" }],
									field_order: 3,
									field_type: "form",
									child_forms: [
										{
											active: true,
											form_id: "AB18D805-0A0D-4A8D-BF59-1D9876EB7370",
											form_label: "Passage Form",
											form_name: "Organoids|$|Freeze Organoids|$|Aliquots_child_form|$|Passage Form_child_form",
											form_position: 0,
											form_fields: [
												{
													active: true,
													field_id: "C35FD0B6-F45A-49BD-8AAD-335FB72D302B",
													field_label: "Notes",
													field_name: "Organoids|$|Freeze Organoids|$|Aliquots_child_form|$|Passage Form_child_form|$|Notes",
													field_order: 0,
													field_type: "str",
												},
											],
										},
									],
								},
							],
						},
					],
				},
				{
					active: true,
					child_form_id: "86ACDAE7-32BD-494C-8E8E-676E0226A848",
					field_id: "F93D0597-9436-4B3E-AC05-18F1400D1C39",
					field_label: "Another Form",
					field_name: "Organoids|$|Freeze Organoids|$|Another Form",
					field_order: 3,
					field_type: "form",
					child_forms: [
						{
							active: true,
							form_fields: null,
							form_id: "86ACDAE7-32BD-494C-8E8E-676E0226A848",
							form_label: "Another Form",
							form_name: "Organoids|$|Freeze Organoids|$|Another Form_child_form",
							form_position: 0,
						},
					],
				},
			],
		},
	],
};

/** A template with main forms only and choice fields, forms not in the order of their position. */
export const koordinationTemplate = {
	active: true,
	current_step: 1,
	process_id: "T-KOORD",
	process_name: "MTB",
	forms: [
		{
			active: true,
			form_id: "f-patho",
			form_label: "Pathologie",
			form_name: "MTB|$|Pathologie",
			form_position: 1,
			form_fields: [
				{ active: true, field_id: "d1", field_label: "Probeneingang", field_name: "MTB|$|Pathologie|$|Probeneingang", field_order: 0, field_type: "date" },
				{ active: true, field_id: "b1", field_label: "QC erfolgreich?", field_name: "MTB|$|Pathologie|$|QC erfolgreich?", field_order: 1, field_type: "bool" },
			],
		},
		{
			active: true,
			form_id: "f-koord",
			form_label: "Koordination",
			form_name: "MTB|$|Koordination",
			form_position: 0,
			form_fields: [
				{ active: true, field_id: "s1", field_label: "Diagnose", field_name: "MTB|$|Koordination|$|Diagnose", field_order: 0, field_type: "str" },
				{
					active: true,
					field_id: "e1",
					field_label: "Sequenzierungsempfehlung",
					field_name: "MTB|$|Koordination|$|Sequenzierungsempfehlung",
					field_order: 1,
					field_type: "enum",
					enum_options: [
						{ active: true, id: "o-1", option: "WGS", position: 0 },
						{ active: true, id: "o-2", option: "Panel", position: 1 },
					],
				},
			],
		},
	],
};
