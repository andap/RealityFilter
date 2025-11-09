(function(){

window.filters.push({
	name : 'challenge3',
	author : 'workshop',
	draw : function (canvas, context) {
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

		// TODO: Remove all green by setting the green channel to 0
		// Hint: Green is at data[i + 1]

		context.putImageData(imageData, 0, 0);
	}
});

}());
