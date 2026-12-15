import { Box, Link, TablePagination, Typography } from "@mui/material";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { usePageHeader, useFeature, useReportRequestError, useViewLink } from "../../../core";
import { LoadingState } from "../../../shared";
import { molecularDataTestIds } from "../testIds";
import { usePaperLayout } from "../variants/paperLayoutSource";
import { resolveLayout } from "../variants/resolveLayout";
import { pageSizes, useVariantPage } from "../variants/useVariantPage";
import { VariantPaper } from "../variants/VariantPaper";
import { VariantsHeader } from "../variants/VariantsHeader";

const t = molecularDataTestIds;

/** The page selection with the choice of the page size, above or below the papers. */
function Pagination({ position, count, page, size, onPage, onSize }: { position: "top" | "bottom"; count: number; page: number; size: number; onPage: (page: number) => void; onSize: (size: number) => void }) {
	const { t: text } = useTranslation("molecular-data");
	const bottom = position === "bottom";
	return (
		<TablePagination
			component="div"
			data-testid={bottom ? t.variantsPaginationBottom : t.variantsPagination}
			count={count}
			page={page - 1}
			rowsPerPage={size}
			rowsPerPageOptions={[...pageSizes]}
			onPageChange={(_event, next) => onPage(next + 1)}
			onRowsPerPageChange={(event) => onSize(Number(event.target.value))}
			labelRowsPerPage={text("variants.pagination.rowsPerPage")}
			labelDisplayedRows={({ from, to, count: all }) => text("variants.pagination.displayed", { from, to, count: all })}
			slotProps={{
				select: { "data-testid": bottom ? t.variantsPageSizeBottom : t.variantsPageSize } as object,
				actions: {
					previousButton: { "data-testid": bottom ? t.variantsPagePreviousBottom : t.variantsPagePrevious, "aria-label": text("variants.pagination.previous") } as object,
					nextButton: { "data-testid": bottom ? t.variantsPageNextBottom : t.variantsPageNext, "aria-label": text("variants.pagination.next") } as object,
				},
			}}
			sx={{ flexShrink: 0 }}
		/>
	);
}

/**
 * The page of the entry `variants`: the variants of the session as one paper
 * per variant (layout from `usePaperLayout`), page by page. Above: the number
 * of variants and the page selection, then the header row with the labels of
 * the slots; below the papers the page selection again. Page and size are the
 * view parameters `page` and `size`.
 */
export default function VariantsPage() {
	const { t: text, i18n } = useTranslation("molecular-data");
	usePageHeader(
		<Box sx={{ p: 2 }}>
			<Typography variant="h6" component="h1">
				{text("entry.variants")}
			</Typography>
		</Box>,
	);
	const language = i18n.language.split("-")[0] ?? "de";
	const layout = usePaperLayout();
	const variants = useVariantPage();
	const filterActive = useFeature("filter");
	const viewLink = useViewLink();
	const reportRequestError = useReportRequestError();
	const error = variants.status === "error" ? variants.error : undefined;
	const loadError = text("variants.loadError");
	useEffect(() => {
		if (error !== undefined) void reportRequestError(error, { display: "banner", action: "load-variants", message: "loading the variants failed", userMessage: loadError });
	}, [error, reportRequestError, loadError]);

	const columns = variants.status === "ready" ? variants.columns : undefined;
	const patients = variants.status === "ready" ? variants.patients : undefined;
	const slots = useMemo(() => (columns && patients ? resolveLayout(layout, columns, patients, language) : []), [layout, columns, patients, language]);

	let content;
	if (variants.status === "pending" || variants.status === "loading") {
		content = <LoadingState state="loading" text={text("variants.loading")} testId={t.variantsLoading} />;
	} else if (variants.status === "error") {
		content = <LoadingState state="failed" onRetry={variants.retry} testId={t.variantsFailed} retryTestId={t.variantsRetry} />;
	} else if (variants.status === "none") {
		content = (
			<Box data-testid={t.variantsNothingLoaded} sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1 }}>
				<Typography>{text("variants.nothingLoaded")}</Typography>
				{filterActive && (
					<Link component={RouterLink} data-testid={t.variantsToFilter} to={viewLink({ ownerId: "molecular-data", name: "filter", host: { ownerId: "molecular-data", name: "genetics" } })}>
						{text("variants.toFilter")}
					</Link>
				)}
			</Box>
		);
	} else {
		const pagination = (position: "top" | "bottom") =>
			variants.total === 0 ? null : <Pagination position={position} count={variants.total} page={variants.page} size={variants.size} onPage={variants.setPage} onSize={variants.setSize} />;
		content = (
			<>
				<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
					<Typography data-testid={t.variantsCount} variant="subtitle1">
						{text("variants.count", { count: variants.total })}
					</Typography>
					{pagination("top")}
				</Box>
				{variants.total === 0 ? (
					<Typography data-testid={t.variantsNone} color="text.secondary">
						{text("variants.none")}
					</Typography>
				) : (
					<>
						{variants.loading && <LoadingState state="loading" text={text("variants.loading")} testId={t.variantsLoading} />}
						<VariantsHeader slots={slots} />
						<Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
							{variants.rows.map((row) => (
								<VariantPaper key={row.variant_id} row={row} slots={slots} />
							))}
						</Box>
						{pagination("bottom")}
					</>
				)}
			</>
		);
	}

	return (
		<Box data-testid={t.variantsPage} sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
			{content}
		</Box>
	);
}
