
using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Text.Json;

[Route("checkout")]
public class CheckoutController : Controller
{
    private readonly JoPaccPaymentService _paymentService;
    private readonly IWebHostEnvironment _environment;

    public CheckoutController(
        JoPaccPaymentService paymentService,
        IWebHostEnvironment environment)
    {
        _paymentService = paymentService;
        _environment = environment;
    }

    // GET /checkout
    [HttpGet("")]
    public IActionResult Index()
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        return View();
    }

    // POST /checkout/start
    [HttpPost("start")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Start(
        [FromBody] CheckoutStartRequest input,
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        if (input == null)
            return BadRequest(new { error = "Invalid request." });

        // Demo plans. Replace with EF Core database prices later.
        var plan = input.PlanId?.ToLowerInvariant() switch
        {
            "basic" => new { Name = "Basic", Price = 25.00m },
            "pro" => new { Name = "Professional", Price = 50.00m },
            "business" => new { Name = "Business", Price = 100.00m },
            _ => null
        };

        if (plan == null)
            return BadRequest(new { error = "Invalid subscription plan." });

        var paymentData = new
        {
            groupHeader = new
            {
                batchBooking = "true",
                numberOfTrx = "1",
                paymentMethod = "DOMESTIC.CLIQ",
                totalTrxAmount = new
                {
                    amount = plan.Price,
                    currency = "JOD"
                },
                batchPurpose = "PIS.IPS.Initiation.ecom"
            },
            instructionsInfo = new[]
            {
                new
                {
                    trxAmount = new
                    {
                        amount = plan.Price,
                        currency = "JOD"
                    },
                    identifications = new
                    {
                        endToEnd = "WUSOOL-" + Guid.NewGuid().ToString("N")
                    },
                    remittanceInformation = new
                    {
                        unstructured = new[]
                        {
                            "Wusool " + plan.Name + " sandbox subscription"
                        }
                    }
                }
            }
        };

        try
        {
            using var response =
                await _paymentService.InitiatePaymentAsync(
                    paymentData, cancellationToken);

            var root = response.RootElement;

            var messageId = root.GetProperty("messageId").GetString();
            var status = root.GetProperty("totalResult").GetString();

            string? instructionId = null;

            if (root.TryGetProperty("instructionsInfo", out var instructions)
                && instructions.ValueKind == JsonValueKind.Array
                && instructions.GetArrayLength() > 0
                && instructions[0].TryGetProperty(
                    "instructionId", out var instruction))
            {
                instructionId = instruction.GetString();
            }

            return Json(new
            {
                messageId,
                instructionId,
                status,
                plan = plan.Name,
                amount = plan.Price,
                currency = "JOD",
                paymentMethod = "CliQ",
                settlementVerified = false
            });
        }
        catch (HttpRequestException ex)
        {
            return StatusCode(502, new
            {
                error = "JoPACC Sandbox rejected the payment request.",
                details = ex.Message
            });
        }
        catch (JsonException)
        {
            return StatusCode(502, new
            {
                error = "Invalid response from JoPACC Sandbox."
            });
        }
        catch (KeyNotFoundException)
        {
            return StatusCode(502, new
            {
                error = "Missing fields in JoPACC response."
            });
        }
    }

    // GET /checkout/status/{messageId}
    [HttpGet("status/{messageId}")]
    public async Task<IActionResult> Status(
        string messageId,
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        try
        {
            using var response =
                await _paymentService.GetPaymentStatusAsync(
                    messageId, cancellationToken);

            return Content(
                response.RootElement.GetRawText(),
                "application/json");
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, new
            {
                error = "Unable to retrieve payment status."
            });
        }
    }
}

public class CheckoutStartRequest
{
    public string? PlanId { get; set; }
}
