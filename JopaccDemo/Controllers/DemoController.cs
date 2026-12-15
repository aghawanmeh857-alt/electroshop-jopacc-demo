using Microsoft.AspNetCore.Mvc;

[Route("demo")]
public class DemoController : Controller
{
    [HttpGet("")]
    public IActionResult Index()
    {
        return View();
    }

    [HttpPost("pay")]
    [ValidateAntiForgeryToken]
    public IActionResult Pay([FromBody] DemoPaymentRequest? request)
    {
        var number = request?.Phone?.Trim();

        if (string.IsNullOrEmpty(number) ||
            number.Length < 8 ||
            number.Length > 15 ||
            !number.All(char.IsDigit))
        {
            return BadRequest(new { error = "اكتب رقمًا تجريبيًا من 8 إلى 15 رقمًا." });
        }

        return Json(new
        {
            status = "نجحت المحاكاة",
            reference = "DEMO-" + Guid.NewGuid().ToString("N")[..8].ToUpperInvariant(),
            amount = 1,
            currency = "JOD",
            realPayment = false
        });
    }
}

public class DemoPaymentRequest
{
    public string? Phone { get; set; }
}
