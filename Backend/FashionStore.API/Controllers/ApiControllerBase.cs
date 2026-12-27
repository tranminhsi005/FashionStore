using FashionStore.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    public abstract class ApiControllerBase : ControllerBase
    {
        protected const string PublicCatalogCacheControl =
            "public, max-age=300, stale-while-revalidate=600";

        protected bool TryLayNguoiDungId(out Guid nguoiDungId)
        {
            return Guid.TryParse(User.FindFirst("sub")?.Value, out nguoiDungId);
        }

        protected IActionResult TraLoiSuccessFalse(AppServiceException ex)
        {
            return StatusCode(ex.StatusCode, new
            {
                success = false,
                message = ex.Message
            });
        }

        protected async Task<IActionResult> ThucThiSuccessAsync(
            Func<Task<IActionResult>> action)
        {
            try
            {
                return await action();
            }
            catch (AppServiceException ex)
            {
                return TraLoiSuccessFalse(ex);
            }
        }

        protected async Task<IActionResult> ThucThiMessageAsync(
            Func<Task<IActionResult>> action)
        {
            try
            {
                return await action();
            }
            catch (AppServiceException ex)
            {
                return StatusCode(ex.StatusCode, new { message = ex.Message });
            }
        }

        protected async Task<IActionResult> ThucThiProblemAsync(
            Func<Task<IActionResult>> action,
            string? errorTitle = null)
        {
            try
            {
                return await action();
            }
            catch (AppServiceException ex)
            {
                return errorTitle == null
                    ? Problem(statusCode: ex.StatusCode, detail: ex.Message)
                    : Problem(statusCode: ex.StatusCode, title: errorTitle, detail: ex.Message);
            }
        }
    }
}
